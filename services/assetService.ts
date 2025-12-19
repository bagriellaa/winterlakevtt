// services/assetService.ts - Asset management with Cloud Storage

import { getStorage, ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage';
import { getDb } from './firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { CampaignAsset } from '../types-immersive';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

class AssetService {
  private storage = getStorage();
  private db = getDb();

  async uploadAsset(
    file: File,
    campaignId: string,
    type: CampaignAsset['type'],
    category: string,
    tags: string[] = []
  ): Promise<CampaignAsset> {
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`File too large. Maximum size: 50MB`);
    }

    // Upload to Cloud Storage
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
    const storagePath = `campaigns/${campaignId}/${type}/${timestamp}-${sanitizedFileName}`;
    const storageRef = ref(this.storage, storagePath);

    await uploadBytes(storageRef, file, {
      customMetadata: {
        campaignId,
        uploadedAt: new Date().toISOString(),
      },
    });

    // Get public URL (Cloud Storage doesn't expose direct URLs easily, so we store the path)
    const url = storagePath;

    // Create Firestore document
    const assetDoc = await addDoc(collection(this.db, 'campaign_assets'), {
      campaignId,
      name: file.name,
      type,
      category,
      url,
      storagePath,
      metadata: {
        size: file.size,
        uploadedAt: Timestamp.now(),
        uploadedBy: 'dm', // TODO: get current user
        duration: type === 'music' || type === 'sfx' ? await this.getAudioDuration(file) : undefined,
        dimensions:
          type === 'image' || type === 'map'
            ? await this.getImageDimensions(file)
            : undefined,
        tags,
      },
      starred: false,
      createdAt: Timestamp.now(),
    });

    return {
      id: assetDoc.id,
      campaignId,
      name: file.name,
      type,
      category,
      url,
      metadata: {
        size: file.size,
        uploadedAt: Date.now(),
        uploadedBy: 'dm',
        tags,
      },
      starred: false,
    };
  }

  async listAssets(
    campaignId: string,
    type?: CampaignAsset['type'],
    category?: string
  ): Promise<CampaignAsset[]> {
    let q = query(collection(this.db, 'campaign_assets'), where('campaignId', '==', campaignId));

    if (type) {
      q = query(q, where('type', '==', type));
    }

    if (category) {
      q = query(q, where('category', '==', category));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as CampaignAsset));
  }

  async updateAssetMetadata(assetId: string, metadata: Partial<CampaignAsset>): Promise<void> {
    const assetRef = doc(this.db, 'campaign_assets', assetId);
    await updateDoc(assetRef, {
      ...metadata,
      updatedAt: Timestamp.now(),
    });
  }

  async deleteAsset(assetId: string, storagePath: string): Promise<void> {
    // Delete from Firestore
    const assetRef = doc(this.db, 'campaign_assets', assetId);
    await deleteDoc(assetRef);

    // Delete from Cloud Storage
    const storageRef = ref(this.storage, storagePath);
    await deleteObject(storageRef);
  }

  async toggleStarAsset(assetId: string, starred: boolean): Promise<void> {
    const assetRef = doc(this.db, 'campaign_assets', assetId);
    await updateDoc(assetRef, { starred });
  }

  async searchAssets(
    campaignId: string,
    searchTerm: string
  ): Promise<CampaignAsset[]> {
    // Simple client-side search (Firestore doesn't have full-text search without extensions)
    const allAssets = await this.listAssets(campaignId);
    const lowerSearch = searchTerm.toLowerCase();

    return allAssets.filter(
      (asset) =>
        asset.name.toLowerCase().includes(lowerSearch) ||
        asset.category.toLowerCase().includes(lowerSearch) ||
        asset.metadata.tags.some((tag) => tag.toLowerCase().includes(lowerSearch))
    );
  }

  private async getAudioDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => resolve(audio.duration);
      audio.src = URL.createObjectURL(file);
      // Timeout fallback
      setTimeout(() => resolve(0), 5000);
    });
  }

  private async getImageDimensions(
    file: File
  ): Promise<{ width: number; height: number } | undefined> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => resolve(undefined);
      img.src = URL.createObjectURL(file);
      // Timeout fallback
      setTimeout(() => resolve(undefined), 5000);
    });
  }

  async getAssetUrl(storagePath: string): Promise<string> {
    // In production, use getDownloadURL
    // For now, return path - you'd need to implement a backend endpoint
    // or use Firebase hosting to serve these files
    return `/assets/${storagePath}`;
  }
}

export const assetService = new AssetService();
