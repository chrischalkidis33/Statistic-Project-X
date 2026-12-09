import { API_URL } from "../config.js";

// Το access token μένει σε ref: δεν χρειάζεται να ξανα-ζωγραφίζει
// τα components όταν αλλάζει, και δεν αποθηκεύεται πουθενά μόνιμα.
// Το access token ζει μόνο στην μνήμη του module
let accessToken = null;

export function getAccessToken() {
  return accessToken;
}

//Μια κοινή συνάρτηση για όλα τα requests
async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include", //στέλνει/δέχεται το refresh cookie
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message ?? "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}

// Η μέθοδος που αφορά το Login
export async function login(email, password) {
  const data = await request("/login", {
    method: "POST",
    body: { email, password },
  });
  accessToken = data.accessToken;
  return data.user;
}

//Η μέθοδος που αφορά το Register
export async function register({
  email,
  password,
  first_name,
  last_name,
  company_name,
  location,
}) {
  //έλεγχος και διαχωρισμός του fullname σε fistName και lastName
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2 || parts[0] === "") {
    return null;
  }

  const [first_name, ...rest] = parts;
  const last_name = rest.join(" ");

  return await request("/register", {
    method: "POST",
    body: { email, password, first_name, last_name, company_name, location },
  });
}

//Ακόμα δεν έχω route στο backend για το Logout. Θα γίνει αργότερα
// export async function logout() {
//   try {
//     await request("/logout", { method: "POST" });
//   } finally {
//     accessToken = null; // ό,τι κι αν γίνει, ξεχνάμε το token
//   }
// }

//Η μέθοδος για το refresh. Εκτελείτε στην εκκίνηση της εφαρμογής
//Μεταβλητή που μας ενημερ'ωνει εάν υπάρχει κάποια κλήση refresh σε εξέλιξη
let refreshPromise = null;
export function refresh() {
  if (refreshPromise) return refreshPromise; //υπάρχει ήδη κάποια κλήση σε εξέλιξη
  refreshPromise = (async () => {
    try {
      const data = await request("/refresh", { method: "POST" });
      accessToken = data.accessToken;
      return data.user;
    } catch (err) {
      accessToken = null;
      if (err.status === 401) return null; // απλά δεν έχει session
      throw err;
    } finally {
      refreshPromise = null; //έτοιμο για την επόμενη φορά
    }
  })();
  return refreshPromise;
}
