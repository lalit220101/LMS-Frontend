/**
 * Generate HMAC-SHA512 request signature for API authentication
 * This is required by the backend for request validation
 */

export interface SignatureParams {
  method: string;
  url: string;
  nounce: string;
  authorization: string;
  apiSecret: string;
}

/**
 * Generate HMAC-SHA512 signature for API request
 * 
 * The signature is generated using:
 * - Data: METHOD&URL&NOUNCE&AUTH (URL encoded)
 * - Key: API Secret
 * - Algorithm: HMAC-SHA512
 * - Encoding: Hex -> Base64
 * 
 * Note: Backend expects HMAC result converted to hex string, then base64 encoded
 */
export async function generateRequestSignature({
  method,
  url,
  nounce,
  authorization,
  apiSecret,
}: SignatureParams): Promise<string> {
  // Build the signature data string
  // Note: Authorization is added with & prefix if present (empty string if not)
  const signatureData = `${method.toUpperCase()}&${encodeURIComponent(url)}&${encodeURIComponent(nounce)}${authorization ? `&${encodeURIComponent(authorization)}` : ''}`;

  if (import.meta.env.DEV) {
    console.log('🔐 [Frontend] Signature Generation:');
    console.log('🔐 [Frontend]   - URL for signature:', url);
    console.log('🔐 [Frontend]   - Method:', method.toUpperCase());
    console.log('🔐 [Frontend]   - Nounce:', nounce);
    console.log('🔐 [Frontend]   - Authorization:', authorization ? '***' + authorization.slice(-4) : '(none)');
    console.log('🔐 [Frontend]   - Signature Input:', signatureData);
  }

  const encoder = new TextEncoder();
  
  // Import the secret key for HMAC
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(apiSecret) as unknown as BufferSource,
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );

  // Sign the data
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(signatureData) as unknown as BufferSource
  );

  // Convert signature to hex string (like backend does with toHashString)
  const hashArray = Array.from(new Uint8Array(signature));
  const hashHex = hashArray
    .map(byte => ('00' + byte.toString(16)).slice(-2))
    .join('');

  // Base64 encode the hex string (like backend does)
  const base64String = btoa(hashHex);

  if (import.meta.env.DEV) {
    console.log('🔐 [Frontend]   - Calculated Signature:', base64String);
  }

  return base64String;
}

export default generateRequestSignature;
