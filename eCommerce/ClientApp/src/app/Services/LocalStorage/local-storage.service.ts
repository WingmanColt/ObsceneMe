import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class LocalStorageService {
  constructor() {}

  // Get an item, with a default value fallback
  async getStateItem<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const value = await this.get<T>(key);
      return value !== null && value !== undefined ? value : defaultValue;
    } catch (error) {
      console.error(`Error getting item ${key}: `, error);
      return defaultValue;
    }
  }

  // Generic get method
  get = async <T>(key: string): Promise<T | null> => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      return JSON.parse(item) as T;
    } catch (e) {
      console.error(`Error parsing item ${key}: `, e);
      return null;
    }
  };

  // Generic set method
  set = async <T>(key: string, value: T): Promise<void> => {
    try {
      const dataToStore = typeof value === "string" ? value : JSON.stringify(value);
      localStorage.setItem(key, dataToStore);
    } catch (e) {
      console.error(`Error setting item ${key}: `, e);
    }
  };

  // Remove an item
  remove = async (key: string): Promise<void> => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`Error removing item ${key}: `, e);
    }
  };

  // Clear all items
  clear = async (): Promise<void> => {
    try {
      localStorage.clear();
    } catch (e) {
      console.error("Error clearing localStorage: ", e);
    }
  };
}
