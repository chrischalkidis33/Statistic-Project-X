import ExcelJS from "exceljs";
import path from "path";
import fs from "fs/promises";
import pg from "pg";
import {
  totalRevenue,
  avgRevenueOrders,
  bestClient,
  totalOrders,
  bestProductsCategories,
} from "../utils/dataCalculation.js";

/**
 * Επεξεργάζεται τα uploaded excel αρχεία
 * @param {Array} files - Τα αρχεία xlsx από το Multer(req.files)
 * @param {Object} user - ο χρήστης από το authMiddleware(req.user)
 */
const { Pool } = pg;
//ρύθμιση της σύνδεσης με την βάση postgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function uploadFiles(file, user, reportType) {
  const result = [];
  try {
    let isTransactionStarted = false;
    let client; // δηλώνετε έξω για να είναι προσβάσιμο από το catch
    try {
      //Διαβάζουμε το αρχείο excel
      const workbook = new ExcelJS.Workbook();
      const ext = path.extname(file.originalname).toLowerCase();

      if (ext === ".csv") {
        await workbook.csv.readFile(file.path);
      } else if (ext === ".xlsx") {
        await workbook.xlsx.readFile(file.path);
      } else {
        throw new Error(`Μη υποστηριζόμενο αρχείο: ${ext}`);
      }

      //παίρνουμε το πρώτο sheet
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        throw new Error(
          `Το αρχείο ${file.originalname} δεν έχει φύλλα εργασίας`,
        );
      }

      //μετατροπή σε πίνακα αντικειμένων
      //υποθέτουμε ότι η πρώτη γραμμή είναι οι κεφαλίδες των δεδομένων μας
      const data = []; //τα δεδομένα του αρχείου
      const headers = []; //οι κεφαλίδες του βιβλίου

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) {
          //1. Διαβάζουμε μόνο τα κελιά της πρώτης γραμμής τα οποία έχουν τιμή
          row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
            const headerText = cell.value?.toString()?.trim();
            if (headerText) {
              headers[colNumber] = headerText;
            }
          });
        } else {
          //δεδομένα αρχείου
          const rowData = {};
          let hasAnyRealValue = false; //flag για αγνόηση κενών κελιών
          //2. Κάνουμε loop μόνο τις στήλες που που έχουν οριστεί στο header
          headers.forEach((header, colNumber) => {
            if (!header) return; //αγνούμε τυχόν ενδιάμεσες κενές στήλες

            //Ζητάμε το κελί της συγκεκριμένης στήλης ακόμα και εάν είναι άδειο
            const cell = row.getCell(colNumber);
            let cellValue = cell.value;
            //3.Διαχείριση ειδικών αντικειμένων του ExcelJS (Τύποι, RichText, Ημερομηνίες)
            if (
              cellValue !== null &&
              cellValue !== undefined &&
              typeof cellValue === "object"
            ) {
              if (cellValue instanceof Date) {
                //Διατηρούμε την ημερομηνία ως έχει
                cellValue = cellValue.toLocaleDateString("el-GR");
              } else if (cellValue.result !== undefined) {
                //Περίπτωση μαθηματικού τύπου
                cellValue = cellValue.result;
              } else if (cellValue.text !== undefined) {
                //Περίπτωση Hyperlink ή απλού text object
                cellValue = cellValue.text;
              } else if (Array.isArray(cellValue.richText)) {
                //Περίπτωση μορφοποιημένου κειμένου (Rich Text)
                cellValue = cellValue.richText.map((rt) => rt.text).join("");
              } else {
                cellValue = "";
              }
            }
            //4. Έλεγχος αν το κελί είναι κενό και εφαρμογή της εξαίρεσης
            if (
              cellValue === null ||
              cellValue === undefined ||
              cellValue === ""
            ) {
              rowData[header] = " ";
            } else {
              rowData[header] = cellValue;
              hasAnyRealValue = true; // βρήκαμε έστω και μια πραγματική τιμή στην γραμμή
            }
          });

          //5. Αποθηκεύουμε την γραμμή ΜΟΝΟ αν έχει έστω και ένα κελί με πραγματική τιμή
          if (hasAnyRealValue) {
            data.push(rowData);
          }
        }
      });

      // Εδώ μπορείς να κάνεις ό,τι θέλεις:
      // - να τα αποθηκεύσεις στη βάση
      //η μεταβλητή data εχει όλα τα δεδομένα
      //Καθαρισμός κενών θέσεων από τον πίνακα headers
      const cleanHeaders = headers.filter(Boolean);

      //έλεγχος εάν το αρχείο περιέχει δεδομένα
      if (data.length === 0) {
        throw new Error(`Το αρχείο ${file.originalname} δεν περιέχει δεδομένα`);
      }

      //Δημιουργία Transaction. Προσοχή θέλει await
      client = await pool.connect();
      //1.1 Αποθήκευση στην βάση με transaction
      await client.query("BEGIN");
      isTransactionStarted = true;
      //1.2 Εισαγωγή στον πίνακα file_uploads
      const uploadRes = await client.query(
        `
        INSERT INTO file_uploads(user_id, file_name, report_type, detected_columns)
        VALUES ($1,$2,$3,$4) RETURNING id
        `,
        [
          user.userId,
          file.originalname,
          reportType,
          JSON.stringify(cleanHeaders),
        ],
      );
      const uploadId = uploadRes.rows[0].id;

      //Μαζική εισαγωγή των εγγραφών (Bulk Insert)
      //Χρησιμοποιούμε το jsonb_array_elements της postgresql για να στείλουμε όλο το array με ένα query.
      const insertRes = await client.query(
        `INSERT INTO dynamic_erp_records (upload_id, user_id, row_data)
        SELECT $1, $2, elem
        FROM jsonb_array_elements($3::jsonb) AS elem
        ON CONFLICT DO NOTHING`,
        [uploadId, user.userId, JSON.stringify(data)],
      );
      //υπολογισμός των εισαγόμενων εγγραφών χωρίς τις διπλότυπες για σωστό υπολογισμό των KPI's
      const insertedRows = insertRes.rowCount;
      const duplicateRows = data.length - insertedRows;

      if (insertedRows === 0) {
        // Όλες οι γραμμές υπήρχαν ήδη -> ακυρώνουμε το άδειο entry στο file_uploads
        await client.query("ROLLBACK");
        isTransactionStarted = false;
      } else {
        //κλέινουμε το transaction
        await client.query("COMMIT");
        isTransactionStarted = false;
      }

      result.push({
        originalName: file.originalname,
        saveAs: file.filename,
        size: file.size,
        rows: data.length,
        insertedRows: insertedRows,
        duplicateRows: duplicateRows,
        data: data, //αν θες να επιστρέψεις και τα δεδομένα
      });
    } catch (error) {
      if (client && isTransactionStarted) {
        await client.query("ROLLBACK").catch((rbErr) => {
          console.log("Σφάλμα κατά το ROLLBACK", rbErr);
        });
      }
      //προωθούμε το σφάλμα πίσω στον controller data.js
      throw error;
    } finally {
      // Απελευθερώνουμε ΠΑΝΤΑ τη σύνδεση πίσω στο pool
      if (client) {
        client.release();
      }
    }
  } finally {
    // Εξωτερικό finally: Εγγυάται ότι ΟΛΑ τα προσωρινά αρχεία του Multer
    // θα διαγραφούν από τον δίσκο, ακόμα κι αν το 1ο αρχείο χτυπήσει error.
    if (file?.path) {
      await fs.unlink(file.path).catch(() => {});
    }
  }

  return result;
}

const VALID_MONTH = new Set([
  "Ιανουάριος",
  "Φεβρουάριος",
  "Μάρτιος",
  "Απρίλιος",
  "Μάιος",
  "Ιούνιος",
  "Ιούλιος",
  "Αύγουστος",
  "Σεπτέμβριος",
  "Οκτώβριος",
  "Νοέμβριος",
  "Δεκέμβριος",
]);
async function getData(user, month) {
  const result = {
    totalRev: 0,
    topClient: null,
    avgPricePerOrder: 0,
    numOfOrders: 0,
    topProductsCategories: null,
  };
  try {
    const rawMonth = month === typeof "string" ? month.trim() : "";
    const monthFilter =
      !rawMonth || rawMonth.toLowerCase() === "all" || rawMonth === "-"
        ? null
        : rawMonth;

    if (monthFilter && !VALID_MONTH.has(monthFilter)) {
      const error = new Error("Μη έγκυρος μήνας");
      error.statusCode = 400;
      throw error;
    }
    const [revenue, clients, avgRevenue, orders, productsCat] =
      await Promise.all([
        totalRevenue(user, monthFilter),
        bestClient(user, monthFilter),
        avgRevenueOrders(user, monthFilter),
        totalOrders(user, monthFilter),
        bestProductsCategories(user, monthFilter),
      ]);
    result.totalRev = revenue;
    result.topClient = clients;
    result.avgPricePerOrder = avgRevenue;
    result.numOfOrders = orders;
    result.topProductsCategories = productsCat;

    //επιστροφή αποτελέσματος
    return result;
  } catch (error) {
    //προωθούμε το σφάλμα πίσω στον controller data.js
    throw error;
  }
}

export { uploadFiles, getData };
