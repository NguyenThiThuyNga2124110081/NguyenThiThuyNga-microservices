export default function ErrorAlert({ errorMessage, fieldErrors = {} }) {
  if (!errorMessage) return null;

  return (
    <div className="alert alert-error">
      <strong>{errorMessage}</strong>
      {Object.keys(fieldErrors).length > 0 && (
        <ul style={{ marginTop: 6, paddingLeft: 18 }}>
          {Object.entries(fieldErrors).map(([field, msg]) => (
            <li key={field}>
              <strong>{field}:</strong> {msg}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
