/**
 * Uploads a PNG Buffer to LinkedIn via /rest/images?action=initializeUpload.
 */
export async function uploadImage({
  accessToken,
  authorUrn,
  apiVersion,
  pngBuffer,
  fetchImpl = fetch,
}) {
  const initRes = await fetchImpl('https://api.linkedin.com/rest/images?action=initializeUpload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Linkedin-Version': apiVersion,
      'X-Restli-Protocol-Version': '2.0.0',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ initializeUploadRequest: { owner: authorUrn } }),
  });

  if (!initRes.ok) {
    throw new Error(`LinkedIn image init failed (${initRes.status}): ${await initRes.text()}`);
  }
  const { value } = await initRes.json();
  if (!value?.uploadUrl || !value?.image) {
    throw new Error('LinkedIn image init missing uploadUrl or image URN');
  }

  const putRes = await fetchImpl(value.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'image/png' },
    body: pngBuffer,
  });
  if (!putRes.ok) {
    throw new Error(`LinkedIn image binary upload failed (${putRes.status})`);
  }
  return value.image;
}
