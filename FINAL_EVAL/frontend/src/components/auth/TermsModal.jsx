/** Terms and Privacy Policy modal. */
export default function TermsModal({ open, onClose }) {
  return (
    <div id="termsModal" className="modal" style={{ display: open ? 'block' : 'none' }}>
      <div className="modal-content">
        <span className="close-button" id="closeModal" onClick={onClose}>&times;</span>
        <h2>Terms and Privacy Policy</h2>
        <p>
          This is a demonstration application. By creating an account, you agree to the following terms for the purpose of this evaluation.
        </p>
        <h4>1. Account and Data Protection</h4>
        <p>
          Your account credentials are authenticated via the BypassFX Express API, stored in MongoDB Atlas, and hashed server-side using bcryptjs (12 salt rounds). Sessions are authenticated with signed JSON Web Tokens (JWT).
        </p>
        <h4>2. Data Usage &amp; Session Storage</h4>
        <p>
          Your session token and non-sensitive profile metadata are cached in browser storage (localStorage or sessionStorage) to keep you signed in, and conversion history is synced with your account in MongoDB.
        </p>
        <h4>3. No Real Financial Transactions</h4>
        <p>
          Bypass-FX is a simulator. No real money is ever transferred or converted. Exchange rates are fetched from live public APIs for realism, but all route calculations and saved conversions are simulated.
        </p>
        <h4>4. Limitation of Liability</h4>
        <p>
          The creators and contributors of this project are not liable for any data loss or security issues resulting from the use of this demo application. It is intended for educational and portfolio purposes only.
        </p>
        <p>
          By checking the box, you acknowledge that you have read, understood, and agree to these terms.
        </p>
      </div>
    </div>
  );
}
