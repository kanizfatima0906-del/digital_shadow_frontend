import { useEffect, useState } from 'react';
import { scanService } from '../services/scanService';

export function useScans() {
  const [scans, setScans] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    scanService.list().then(({ data }) => setScans(data.scans))
      .catch(() => setError('Could not load scans'));
  }, []);

  return { scans, error };
}
