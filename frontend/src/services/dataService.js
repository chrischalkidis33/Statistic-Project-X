import { API_URL } from "../config.js";
import { getAccessToken, refresh } from "./authService.js";

async function sendUploadRequest(file, token) {
  //δημιουργία formData σε κάθε κλήση
  const formData = new FormData();
  formData.append("myFile", file);
  return await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
}

export async function uploadFiles(file) {
  try {
    let token = await getAccessToken();

    //έλεγχος για το token
    if (!token) {
      throw new Error("Δεν βρέθηκε νέο token. Παρακαλώ συνδεθείτε.");
    }
    let response = await sendUploadRequest(file, token);

    if (response.status === 401) {
      try {
        //καλείς το refresh για να πάρεις νέο token
        const newToken = await refresh();
        //εαν το refresh δεν επιστρέφει απευθείας το νέο token, τότε το παίρνεις από το getAccessToken.
        //Βεβαίωση ότι παίρνει string και όχι Object
        token =
          typeof newToken === "string" ? newToken : await getAccessToken();

        //έλεγχος του token
        if (!token) {
          throw new Error("Αποτυχία ανάκτησης νέου token.");
        }
        //ξανά δοκιμάζεις το upload
        response = await sendUploadRequest(file, token);
      } catch (err) {
        //αν αποτύχει το refresh, ξανά στέλνεις τον χρήστη για Login
        throw new Error("Η συνεδρία έληξε. Παρακαλώ συνδεθείτε ξανά.");
        //εδώ πρέπει να κάνει ανακατεύθυνση στο login page
      }
    }

    //Ασφαλής ανάγνωση της απάντησης
    const contentType = response.headers.get("content-type");
    const data = contentType?.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message =
        typeof data === "object"
          ? data.message
          : data || `Το upload απέτυχε με κωδικό: ${response.status}`;
      throw new Error(message);
    }
    //Επιστροφή αποτελεσμάτων μετά από επιτυχές request
    return data;
  } catch (error) {
    console.error("Error uploading file", error);
    throw error; //προωθε'ι το σφάλμα στο component για να το διαχειριστεί στο UI
  }
}

async function getKPIData(token, selectedDate) {
  const url = new URL(`${API_URL}/results`);
  if (selectedDate?.from && selectedDate?.to) {
    url.searchParams.set("from", selectedDate.from);
    url.searchParams.set("to", selectedDate.to);
  }
  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });

  return res;
}

export async function getStatisticData(selectedDate) {
  try {
    let token = await getAccessToken(); //παίρνουμε το token που είναι ενεργό
    if (!token) {
      throw new Error("Δεν βρέθηκε νέο Token. Παρακαλώ συνδεθείτε");
    }

    let response = await getKPIData(token, selectedDate);
    if (response.status === 401) {
      try {
        const newToken = await refresh();
        token =
          typeof newToken === "string" ? newToken : await getAccessToken();
        //έλεγχος ξανά εάν το token είναι έγκυρο
        if (!token) {
          throw new Error("Αποτυχία ανάκτησης νέου token.");
        }

        //κάλεσμα ξανά της μεθόδου για request στο backend
        response = await getKPIData(token, selectedDate);
      } catch (error) {
        throw new Error("Οι συνεδρία έχει λήξη. Παρακαλώ συνδεθείτε ξανά");
        //εδώ πρέπει να κάνει ανακατεύθυνση στο login page
      }
    }
    //έλεγχος εάν το response είναι οκ
    if (!response.ok) {
      throw new Error(`Η ανάκτηση των δεδομένων απέτυχε: ${response.status}`);
    }
    //Ασφαλής ανάγνωση της απάντησης
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }
    //επιστροφή απάντησης στο front end
    return await response.text();
  } catch (error) {
    console.error("Error: Unable to get data from database", error);
    throw error; //προωθε'ι το σφάλμα στο component για να το διαχειριστεί στο UI
  }
}
