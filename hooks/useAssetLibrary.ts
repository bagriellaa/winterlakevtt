import { useState, useCallback } from 'react';

export interface Asset {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'document';
  url: string;
  uploadedAt: Date;
}

export const useAssetLibrary = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);

  const addAsset = useCallback((asset: Asset) => {
    setAssets(prev => [...prev, asset]);
  }, []);

  const removeAsset = useCallback((id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  }, []);

  const getAssetsByType = useCallback((type: Asset['type']) => {
    return assets.filter(a => a.type === type);
  }, [assets]);

  return {
    assets,
    loading,
    setLoading,
    addAsset,
    removeAsset,
    getAssetsByType,
  };
};
