import pg from "pg";
const { Pool } = pg;
//ρύθμιση της σύνδεσης με την βάση postgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
//μέθοδος όπου εμφανίζουμε τον συνολικό τζίρο
async function totalRevenue(user, month) {
  try {
    const result = await pool.query(
      `
      SELECT 
        COALESCE(
          SUM(
            COALESCE(
              NULLIF(
                TRIM(row_data ->> 'Αξία πώλησης'),
                ''
              )::NUMERIC,
              0
            )
          ),
          0
        ) AS total_revenue
      FROM dynamic_erp_records
      WHERE user_id = $1 AND 
    (
      NULLIF(TRIM(row_data ->> 'Κωδικός'), '') IS NOT NULL OR
      NULLIF(TRIM(row_data ->> 'Κωδικός Προϊόντος'), '') IS NOT NULL
    ) AND COALESCE(TRIM(row_data ->> 'Επωνυμία'), '') NOT LIKE '%Σύνολο%'
     AND ($2::text IS NULL OR TRIM(row_data ->> 'Μήνας') = $2)
      `,
      [user.userId, month],
    );

    return Number(result.rows[0].total_revenue);
  } catch (error) {
    console.error("Σφάλμα στη συνάρτηση totalRevenue:", error);
    throw error; // Προωθούμε το σφάλμα ώστε να το πιάσει το try/catch του DataService
  }
}
//μέθοδος για την εμφάνιση των κορυφαίων πελατών
async function bestClient(user, month) {
  try {
    const result = await pool.query(
      `
      SELECT 
        COALESCE(NULLIF(TRIM(row_data ->> 'Κωδικός'), ''), 'Χωρίς Κωδικό') AS customer_code,
        COALESCE(NULLIF(TRIM(row_data ->> 'Επωνυμία'), ''), 'Άγνωστος Πελάτης') AS customer_name,
        SUM(
          COALESCE(
            NULLIF(TRIM(row_data ->> 'Αξία πώλησης'), '')::NUMERIC, 
            0
          )
        ) AS total_revenue,
        COUNT(*) AS total_records
      FROM dynamic_erp_records
      WHERE user_id = $1 AND
      (
      NULLIF(TRIM(row_data ->> 'Κωδικός'), '') IS NOT NULL OR
      NULLIF(TRIM(row_data ->> 'Κωδικός Προϊόντος'), '') IS NOT NULL
    ) AND COALESCE(TRIM(row_data ->> 'Επωνυμία'), '') NOT LIKE '%Σύνολο%'
     AND ($2::text IS NULL OR TRIM(row_data ->> 'Μήνας') = $2)
      GROUP BY 
        row_data ->> 'Κωδικός',
        row_data ->> 'Επωνυμία'
      ORDER BY total_revenue DESC
      LIMIT 1
      `,
      [user.userId, month],
    );

    return result.rows;
  } catch (error) {
    console.error("Σφάλμα στη συνάρτηση bestClient:", error);
    throw error; // Προωθούμε το σφάλμα ώστε να το πιάσει το try/catch του DataService
  }
}

async function totalOrders(user, month) {
  try {
    const result = await pool.query(
      `
      SELECT COUNT(*)::INT AS total_orders
      FROM dynamic_erp_records
      WHERE user_id = $1
      AND (
      NULLIF(TRIM(row_data ->> 'Κωδικός'), '') IS NOT NULL OR
      NULLIF(TRIM(row_data ->> 'Κωδικός Προϊόντος'), '') IS NOT NULL
    ) AND COALESCE(TRIM(row_data ->> 'Επωνυμία'), '') NOT LIKE '%Σύνολο%'
     AND ($2::text IS NULL OR TRIM(row_data ->> 'Μήνας') = $2)
      `,
      [user.userId, month],
    );
    return Number(result.rows[0].total_orders);
  } catch (error) {
    console.error("Σφάλμα στη συνάρτηση totalOrders:", error);
    throw error; // Προωθούμε το σφάλμα ώστε να το πιάσει το try/catch του DataService
  }
}

async function avgRevenueOrders(user, month) {
  try {
    const totRevenue = await totalRevenue(user, month);
    //Συνολικές παραγγελίες για έναν χρήστη
    const numOfOrders = await totalOrders(user, month);
    const result = totRevenue / numOfOrders;
    return result;
  } catch (error) {
    console.error("Σφάλμα στη συνάρτηση avgRevenueOrders:", error);
    throw error; // Προωθούμε το σφάλμα ώστε να το πιάσει το try/catch του DataService
  }
}

async function bestProductsCategories(user, month) {
  try {
    const result = await pool.query(
      `
      SELECT 
        COALESCE(NULLIF(TRIM(row_data ->> 'Κατηγορία 01'), ''), 'Χωρίς Κατηγορία 01') AS category_one,
        COALESCE(NULLIF(TRIM(row_data ->> 'Κατηγορία 02'), ''), 'Χωρίς Κατηγορία 02') AS category_two,
        COALESCE(NULLIF(TRIM(row_data ->> 'Κατηγορία 03'), ''), 'Χωρίς Κατηγορία 03') AS category_three,
        SUM(
          COALESCE(
            NULLIF(
              REPLACE(
                TRIM(row_data ->> 'Αξία πώλησης'),
                ',',
                '.'
              ),
              ''
            )::NUMERIC,
            0
          )
        ) AS total_revenue,

        COUNT(*) AS total_records
      FROM dynamic_erp_records
      WHERE user_id = $1 AND
      (
      NULLIF(TRIM(row_data ->> 'Κωδικός'), '') IS NOT NULL 
      OR
      NULLIF(TRIM(row_data ->> 'Κωδικός Προϊόντος'), '') IS NOT NULL
    ) 
      AND COALESCE(
      TRIM(row_data ->> 'Επωνυμία'), ''
      ) NOT LIKE '%Σύνολο%'
      AND ($2::text IS NULL OR TRIM(row_data ->> 'Μήνας') = $2)
      GROUP BY 1, 2, 3
      ORDER BY total_revenue DESC
      LIMIT 10
      `,
      [user.userId, month],
    );

    return result.rows;
  } catch (error) {
    console.error("Σφάλμα στη συνάρτηση bestProducts:", error);
    throw error; // Προωθούμε το σφάλμα ώστε να το πιάσει το try/catch του DataService
  }
}

export {
  totalRevenue,
  avgRevenueOrders,
  bestClient,
  totalOrders,
  bestProductsCategories,
};
