/** Status banner above auth forms. `banner` = { message, type: 'error' | 'success' } or null. */
export default function FormBanner({ banner }) {
  return (
    <div className={banner ? `banner show ${banner.type || 'error'}` : 'banner'} id="formBanner">
      {banner ? banner.message : ''}
    </div>
  );
}
