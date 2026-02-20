import { useState, useCallback } from 'react';
import { getItem, setItem } from '../utils/storage';

export default function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    const item = getItem(key);
    return item !== null ? item : initialValue;
  });

  const setValue = useCallback((value) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value;
    setStoredValue(valueToStore);
    const result = setItem(key, valueToStore);
    if (result && result.error === 'quota_exceeded') {
      return { error: 'quota_exceeded' };
    }
    return true;
  }, [key, storedValue]);

  return [storedValue, setValue];
}
