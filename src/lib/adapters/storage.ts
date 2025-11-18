/**
 * Storage Adapter Interface
 * Allows plugging different storage systems (S3, Azure Blob, Local FS, etc.)
 */

export interface StorageObject {
  key: string
  url: string
  size: number
  contentType: string
  metadata?: Record<string, any>
}

export interface IStorageAdapter {
  upload(key: string, data: Buffer, contentType: string): Promise<StorageObject>
  download(key: string): Promise<Buffer>
  delete(key: string): Promise<void>
  getUrl(key: string): Promise<string>
  list(prefix: string): Promise<StorageObject[]>
}

/**
 * In-memory storage adapter (default for testing)
 */
export class InMemoryStorageAdapter implements IStorageAdapter {
  private storage: Map<string, Buffer> = new Map()
  private metadata: Map<string, StorageObject> = new Map()

  async upload(key: string, data: Buffer, contentType: string): Promise<StorageObject> {
    this.storage.set(key, data)
    const obj: StorageObject = {
      key,
      url: `/storage/${key}`,
      size: data.length,
      contentType
    }
    this.metadata.set(key, obj)
    return obj
  }

  async download(key: string): Promise<Buffer> {
    const data = this.storage.get(key)
    if (!data) {
      throw new Error(`Object not found: ${key}`)
    }
    return data
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key)
    this.metadata.delete(key)
  }

  async getUrl(key: string): Promise<string> {
    const obj = this.metadata.get(key)
    if (!obj) {
      throw new Error(`Object not found: ${key}`)
    }
    return obj.url
  }

  async list(prefix: string): Promise<StorageObject[]> {
    const results: StorageObject[] = []
    for (const [key, obj] of this.metadata.entries()) {
      if (key.startsWith(prefix)) {
        results.push(obj)
      }
    }
    return results
  }

  clear(): void {
    this.storage.clear()
    this.metadata.clear()
  }
}

/**
 * S3 storage adapter (stub implementation)
 */
export class S3StorageAdapter implements IStorageAdapter {
  constructor(private config: { bucket: string; region: string }) {}

  async upload(key: string, data: Buffer, contentType: string): Promise<StorageObject> {
    // TODO: Implement S3 upload
    console.log(`[S3] Uploading to ${this.config.bucket}/${key}`)
    return {
      key,
      url: `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}`,
      size: data.length,
      contentType
    }
  }

  async download(key: string): Promise<Buffer> {
    // TODO: Implement S3 download
    throw new Error('Not implemented')
  }

  async delete(key: string): Promise<void> {
    // TODO: Implement S3 delete
    console.log(`[S3] Deleting ${key}`)
  }

  async getUrl(key: string): Promise<string> {
    return `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}`
  }

  async list(prefix: string): Promise<StorageObject[]> {
    // TODO: Implement S3 list
    return []
  }
}

// Global storage adapter instance
let storageAdapter: IStorageAdapter = new InMemoryStorageAdapter()

export function setStorageAdapter(adapter: IStorageAdapter) {
  storageAdapter = adapter
}

export function getStorageAdapter(): IStorageAdapter {
  return storageAdapter
}
