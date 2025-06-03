import { openDB } from 'idb';

const DB_NAME = 'storyshare-db';
const DB_VERSION = 1;
const STORE_NAME = 'stories';

async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function saveStory(story) {
  try {
    const db = await initDB();
    await db.put(STORE_NAME, story);
  } catch (error) {
    console.error('Error saving story to IndexedDB:', error);
    throw new Error(`Failed to save story: ${error.message}`);
  }
}

export async function getStories() {
  try {
    const db = await initDB();
    const stories = await db.getAll(STORE_NAME);
    return stories || [];
  } catch (error) {
    console.error('Error retrieving stories from IndexedDB:', error);
    return [];
  }
}

export async function getStoryById(id) {
  try {
    const db = await initDB();
    const story = await db.get(STORE_NAME, id);
    return story || null;
  } catch (error) {
    console.error(`Error retrieving story ${id} from IndexedDB:`, error);
    return null;
  }
}

export async function deleteStory(id) {
  try {
    const db = await initDB();
    await db.delete(STORE_NAME, id);
    return true;
  } catch (error) {
    console.error(`Error deleting story ${id} from IndexedDB:`, error);
    throw new Error(`Failed to delete story: ${error.message}`);
  }
}

export async function deleteStories() {
  try {
    const db = await initDB();
    await db.clear(STORE_NAME);
    return true;
  } catch (error) {
    console.error(`Error deleting stories from IndexedDB:`, error);
    throw new Error(`Failed to delete stories: ${error.message}`);
  }
}