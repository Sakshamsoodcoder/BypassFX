/** Terms and Privacy Policy modal from CE-2 signup.html (text kept verbatim). */
export default function TermsModal({ open, onClose }) {
  return (
    <div id="termsModal" className="modal" style={{ display: open ? 'block' : 'none' }}>
      <div className="modal-content">
        <span className="close-button" id="closeModal" onClick={onClose}>&times;</span>
        <h2>Terms and Privacy Policy</h2>
        <p>
          This is a demo application. By creating an account, you agree to the following terms for the purpose of this demonstration.
        </p>
        <h4>1. Account and Data Protection</h4>
        <p>
          Your user account is stored locally and secured with client-side SHA-256 cryptographic password hashing using the Web Crypto API. Plaintext passwords are never saved or transmitted.
        </p>
        <h4>2. Data Usage & Local Storage</h4>
        <p>
          The data you provide and your account sessions are securely preserved in browser storage. No private credentials are transmitted to any external server.
        </p>
        <h4>3. No Real Financial Transactions</h4>
        <p>
          Bypass-FX is a simulator. No real money is ever transferred or converted. The currency rates are fetched from a live API for realism, but all calculations and "transactions" are fictional.
        </p>
        <h4>4. Limitation of Liability</h4>
        <p>
          The creators and contributors of this project are not liable for any data loss or security breaches resulting from the use of this demo application. It is intended for educational and portfolio purposes only.
        </p>
        <p>
          By checking the box, you acknowledge that you have read, understood, and agree to these terms.
        </p>
      </div>
    </div>
  );
}
