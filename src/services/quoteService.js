import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, FALLBACK_QUOTES, APP_CONFIG } from '../utils/constants';

const QUOTE_API_URL = 'https://api.quotable.io/random?tags=inspirational|motivational';

export const fetchDailyQuote = async () => {
  try {
    // Check if we have a cached quote from today
    const cachedData = await AsyncStorage.getItem(STORAGE_KEYS.quote);
    
    if (cachedData) {
      const { quote, timestamp } = JSON.parse(cachedData);
      const cacheAge = (Date.now() - timestamp) / (1000 * 60 * 60); // hours
      
      if (cacheAge < APP_CONFIG.quoteCacheDurationHours) {
        return quote;
      }
    }
    
    // Fetch new quote from API
    const response = await fetch(QUOTE_API_URL);
    
    if (!response.ok) {
      throw new Error('Failed to fetch quote');
    }
    
    const data = await response.json();
    const quote = {
      content: data.content,
      author: data.author,
    };
    
    // Cache the quote
    await AsyncStorage.setItem(STORAGE_KEYS.quote, JSON.stringify({
      quote,
      timestamp: Date.now(),
    }));
    
    return quote;
  } catch (error) {
    console.error('Error fetching quote:', error);
    // Return a random fallback quote
    return getRandomFallbackQuote();
  }
};

export const getRandomFallbackQuote = () => {
  const index = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  return FALLBACK_QUOTES[index];
};

export const clearQuoteCache = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.quote);
  } catch (error) {
    console.error('Error clearing quote cache:', error);
  }
};
