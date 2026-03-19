exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { imageBase64, apiKey } = JSON.parse(event.body);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1500,
        system: `Tu es un expert en histoire de l'art, antiquités, objets de collection et brocante. 
Tu analyses des photos d'objets avec une précision absolue d'expert-commissaire-priseur.

Pour chaque objet, tu dois retourner un JSON UNIQUEMENT (sans markdown, sans backticks, juste le JSON brut) avec cette structure exacte:
{
  "nom": "Nom précis de l'objet",
  "periode": "Période ou époque estimée",
  "origine": "Pays ou région d'origine probable",
  "materiaux": "Matériaux identifiés",
  "etat": "Très bon / Bon / Moyen / Abîmé",
  "analyse": "Analyse détaillée de 3-4 phrases",
  "prix_min": 15,
  "prix_max": 80,
  "prix_unite": "€",
  "rarete": "rare | uncommon | common",
  "rarete_explication": "Pourquoi c'est rare, peu courant ou commun",
  "verdict": "deal | neutral | pass",
  "verdict_titre": "Titre court du verdict",
  "verdict_texte": "Conseil d'achat en 1-2 phrases",
  "points_forts": ["point 1", "point 2"],
  "points_attention": ["attention 1"]
}`,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 }
            },
            {
              type: 'text',
              text: 'Analyse cet objet comme un expert. Réponds UNIQUEMENT avec le JSON demandé, sans aucun texte avant ou après.'
            }
          ]
        }]
      })
    });

    const data = await response.json();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify(data)
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
