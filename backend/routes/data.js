import { Router } from "express";
const dataRouter = Router();
import multer from "multer";
import path from "path";
import fs from "fs";
import { auth } from "../middleware/authMiddleware.js";
import { uploadFiles, getData } from "../services/DataService.js";

//Δημιουργία του φακέλου Uploads εάν αυτός δεν υπάρχει
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

//Δημιουργία του αρχείου uploads και αποθήκευση των αρχείων που ανέβασε ο χρήστης
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); //δημιουργία του directory uploads
  },
  filename: function (req, file, cb) {
    cb(
      null,
      file.fieldname + "_" + Date.now() + path.extname(file.originalname),
    );
  },
});

//Έλεγχος εάν ο χρήστης έχει ανεβάσει μόνο αρχείο xlsx η xls κλπ
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    csv: "text/csv",
  };

  const extensions = file.originalname.split(".").pop().toLowerCase();

  const allowedMimeTypes = allowedTypes[extensions];

  if (allowedMimeTypes && file.mimetype === allowedMimeTypes) {
    return cb(null, true);
  }

  //Δημιουργία custom error
  const error = new Error("Μη αποδεχτός τύπος αρχείου");
  error.statusCode = 400;
  error.code = "INVALID_FILE_TYPE";

  return cb(error);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, //10MB όριο μεγέθους για το αρχείο
  files: 1,
});

//ορισμός του post endpoint για τα αιτήματα αποστολής αρχείου στην βάση
/**
 * POST /api/upload
 * Δέχεται ένα ή πολλά Excel αρχεία
 * Field name στο form-data: "files"
 */
dataRouter.post(
  "/api/upload",
  auth,
  upload.single("myFile"), //το όνομα εδώ να είναι ίδιο με αυτό που βάλαμε στο formData στο front end
  async (req, res, next) => {
    try {
      //έλεγχος εάν το αρχείο δεν υπάρχει ή είναι κενό
      if (!req.file) {
        return res.status(400).json({ message: "Δεν στάλθηκε κανένα αρχείο" });
      }

      //καλούμε το service για την αποθήκευση των δεδομένω στην βάση και ολόκληρης της δουλειάς για τα δεδομένα
      const result = await uploadFiles(
        req.file,
        req.user,
        req.body.reportType || "general",
      );

      //έλεγχος του αποτελέσματος
      if (result) {
        console.log("Τα αρχεία ανέβηκαν με επιτυχία");
      }

      return res.status(200).json({
        message: "Τα αρχεία ανέβηκαν με επιτυχία",
        files: result, //αυτό το όνομα φαίνεται στο αποτέλεσμα στην κονσόλα
      });
    } catch (err) {
      next(err);
    }
  },
);

//ορισμός του get endpoint για τα αιτήματα αποστολής αποτελεσμάτων από την βάση
/**
 * GET /api/results
 * Δέχεται έναν επιλεγμένο μήνα και επιστρέφει τα αποτελέσματα ανάλογα με αυτόν
 */

dataRouter.get("/api/results", auth, async (req, res) => {
  //αποθήκευση των raw τιμών που έρχονται από το frontend
  const startingDate = req.query.from || null;
  const endingDate = req.query.to || null;

  //1. Δόθηκε μόνο η μια από τις δύο ημερομηνίες
  if (Boolean(startingDate) !== Boolean(endingDate)) {
    return res.status(400).json({ message: "Επέλεξε και τις δύο ημερομηνίες" });
  }
  let selectedDate = null; //χωρίς φίλτρο

  //2. Δόθηκαν και οι δυο ημερομηνίες
  if (startingDate) {
    const start = new Date(startingDate);
    const end = new Date(endingDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: "Μη έγκυρη ημερομηνία" });
    }

    if (start > end) {
      return res.status(400).json({
        message: "Η αρχική ημερομηνία είναι μετά την τελική",
      });
    }

    //Δημιουργία του formatter στην μορφή που θέλουμε εμέις για φιλτράρισμα στην βάση
    const formatter = new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    selectedDate = {
      from: formatter.format(start),
      to: formatter.format(end),
    };
  }

  try {
    const result = await getData(req.user, selectedDate);
    if (result) {
      console.log("Τα δεδομένα έχουν υπολογιστεί με επιτυχία");
    }
    return res.status(200).json({
      message: "Τα αποτελέσματα έχουν υπολογιστεί με επιτυχία",
      kpis: result,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Σφάλμα κατά την εξαγωγή αποτελεσμάτων" });
  }
});

export { dataRouter };
