import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { UploadCloud, FileSpreadsheet, X } from "lucide-react";
import { useDataFetch } from "../../features/data/hook/useDataFetch";
import "./UploadFile.css";

export default function UploadFile({ isOpen, onClose }) {
  //εισαγωγή της μεθόδου για το ανέβασμα του αρχείου και την εγγραφή των δεδομένων τστην βάση
  const { dataFile, selectFile, clearFile, upload, loading, message, error } =
    useDataFetch();

  //μέθοδος για την αποστολή του αρχείου στο backend
  const onUpload = async (e) => {
    try {
      const success = await upload(dataFile);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.log("Αποτυχία μεταφόρτωσης αρχείου.");
    }
  };

  //μέθοδος που αποθηκέυουμε το αρχείο στο state
  function handleFileUpload(e) {
    if (e.target.files) {
      selectFile(e.target.files[0]);
    }
  }
  // Κλείσιμο με Escape + κλείδωμα του scroll της σελίδας
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="modal" onClick={onClose}>
      <section
        className="upload"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="upload__close"
          onClick={() => {
            clearFile();
            onClose();
          }}
          aria-label="Κλείσιμο"
        >
          <X size={18} />
        </button>

        <header className="upload__head">
          <h2 id="upload-title" className="upload__title">
            Upload Excel
          </h2>
          <p className="upload__subtitle">
            {dataFile ? (
              <>
                <span>File name: {dataFile.name}</span>
                <span>Size: {(dataFile.size / 1024).toFixed(2)}KB</span>
                <span>Type: {dataFile.type}</span>
              </>
            ) : (
              "Ανέβασε ένα αρχείο για να ενημερωθούν τα στατιστικά του dashboard."
            )}
          </p>
        </header>

        <div className="upload__zone">
          <input
            id="upload-input"
            className="upload__input"
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
          />
          <label htmlFor="upload-input" className="upload__dropzone">
            <span className="upload__icon">
              <UploadCloud size={28} />
            </span>
            <span className="upload__text">
              {dataFile ? (
                dataFile.name
              ) : (
                <>
                  <span>Σύρε το αρχείο εδώ ή </span>
                  <span className="upload__link">
                    διάλεξε από τον υπολογιστή
                  </span>
                </>
              )}
            </span>
            <span className="upload__hint">.xlsx, .xls ή .csv · έως 10 MB</span>
          </label>
        </div>

        {/* Εμφάνιση μυνήματος / error */}
        {(message || error) && (
          <p className={error ? "upload_error" : "upload_success"}>
            {message || error?.message}
          </p>
        )}

        <footer className="upload__actions">
          <button
            className="upload__btn upload__btn--ghost"
            onClick={() => {
              clearFile();
              onClose();
            }}
          >
            Ακύρωση
          </button>
          <button
            className="upload__btn upload__btn--primary"
            onClick={() => {
              onUpload();
            }}
            disabled={!dataFile || loading}
          >
            {loading ? "Ανέβασμα..." : "Upload"}
          </button>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
