const FISH_API_URL =
  'https://marcconrad.com/uob/fish/api.php?out=json';

/**
 * Gets a new puzzle from the Fish Game API.
 * This module only handles API communication.
 * It does not control the Phaser scene or game interface.
 */

export async function fetchFishPuzzle() {     //sends a request to the Fish Game API.
  try {
    const response = await fetch(FISH_API_URL);

    if (!response.ok) {  // checks whether the HTTP response indicates success.if fails error message shown 
      throw new Error(
        `Fish API request failed: ${response.status}`
      );
    }

    const data = await response.json();  //reads the returned data in JSON format.

    if (!data || !data.question) {
      throw new Error('The API did not return a puzzle image.');
    }

   
   const originalImageUrl = new URL(data.question);

   const proxyImageUrl =
  '/fish-images' +
   originalImageUrl.pathname +
   originalImageUrl.search;

return {
  imageUrl: proxyImageUrl,
  answerData: data
};
   
  } catch (error) {
    console.error('Fish API error:', error);

    throw new Error(
      'Unable to load the fish puzzle. Please try again.'
    );
  }
}