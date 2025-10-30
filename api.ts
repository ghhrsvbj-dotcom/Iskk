/**
 * NOTE: This is a TypeScript translation of the provided Python script.
 * It attempts to replicate the API request to Facebook using the browser's `fetch` API.
 * 
 * !!! IMPORTANT !!!
 * This request will FAIL in any standard web browser due to CORS (Cross-Origin Resource Sharing) security restrictions.
 * Browsers prevent web pages from making requests to a different domain (like facebook.com) unless that domain
 * explicitly allows it. Facebook does not allow this for its internal APIs.
 * 
 * The "Fetch Error" you are seeing is a direct result of this security feature.
 * 
 * The ONLY correct way to solve this is to use a backend proxy server.
 * 1. Your React App calls your own backend server.
 * 2. Your backend server (running the Python script or similar) calls the Facebook API.
 * 3. Your backend server returns the result to your React App.
 * 
 * This file is provided to match the user's request, but it will not work as intended due to browser security.
 */

export async function validateNumber(number: string): Promise<string> {
  // `params` from the python script are added as URL query parameters
  const url = 'https://www.facebook.com/ajax/login/help/identify.php?ctx=recover';

  // `headers` from the python script
  const headers = {
    'accept': '*/*',
    'accept-language': 'en-US,en;q=0.9',
    'content-type': 'application/x-www-form-urlencoded',
    // NOTE: 'origin', 'referer', and other 'sec-*' headers are controlled by the browser
    // and cannot be set programmatically in a `fetch` request for security reasons.
    // The browser will set them automatically based on the context of the request.
  };

  // `data` from the python script, url-encoded
  const data = {
    'jazoest': '2879',
    'lsd': 'AdGt0-kLUUQ',
    'email': number, // The number to check
    'did_submit': '1',
    '__user': '0',
    '__a': '1',
    '__req': '5',
    '__hs': '20391.BP:DEFAULT.2.0...0',
    'dpr': '1',
    '__ccg': 'EXCELLENT',
    '__rev': '1029157656',
    '__s': 'pz77m2:d4oowb:yc4hov',
    '__hsi': '7566978622197512787',
    '__dyn': '',
    '__hsdp': '',
    '__hblp': '',
    '__spin_r': '',
    '__spin_b': 'trunk',
    '__spin_t': '1761824503',
  };

  const body = new URLSearchParams(data);

  try {
    // NOTE: We cannot set cookies directly like in the Python `requests` library.
    // The browser automatically manages cookies for requests.
    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: body,
      // `mode: 'cors'` is the default. Setting it explicitly.
      mode: 'cors', 
    });

    if (!response.ok) {
        // This part of the code will likely not be reached because a CORS error
        // typically prevents the request from completing and receiving a status code.
        return `Error: HTTP error! status: ${response.status}`;
    }

    const responseText = await response.text();
    
    // Facebook's API response is often prefixed with `for (;;);` which is a JSON hijacking protection.
    // We need to remove it to properly inspect the content.
    const cleanResponseText = responseText.replace(/^for\s\(;;\);/, '');

    // Now check the content for success/failure indicators from the python script
    if (cleanResponseText.includes("These accounts matched your search") || cleanResponseText.includes("redirectPageTo")) {
      return "Valid";
    } else if (cleanResponseText.includes("Your search did not return any results")) {
      return "Invalid";
    } else {
      return "Unknown error";
    }

  } catch (error) {
    console.error("Validation Request Failed:", error);
    // This is the error that will almost certainly be thrown due to the browser's CORS policy.
    return 'Error: Fetch Error (likely CORS issue, check browser console)';
  }
}
