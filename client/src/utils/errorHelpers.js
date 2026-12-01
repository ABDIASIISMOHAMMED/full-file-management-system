export function getErrorMessage(err, fallback = 'Something went wrong') {
  // No response at all: server is down, wrong address, or blocked by CORS
  if (!err.response) {
    return 'Cannot reach the server. Check that the backend is running.';
  }

  const { status, data } = err.response;

  if (data && typeof data === 'object') {
    // express-validator shape: { errors: [{ msg }] }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.msg).join(', ');
    }
    // Standard shape: { message: "..." }
    if (data.message) return data.message;
  }

  // The server answered, but not with one of our JSON messages (for example an HTML "Cannot PUT ..." page)
  return `${fallback} (error ${status})`;
}