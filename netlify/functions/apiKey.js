// This function runs on Netlify's servers and has access to environment variables.
// It securely provides the API key to the client-side code.
exports.handler = async function() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "La variable de entorno API_KEY no está configurada en Netlify." }),
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ apiKey: apiKey }),
  };
};
