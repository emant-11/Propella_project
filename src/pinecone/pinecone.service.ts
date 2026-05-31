import { Injectable } from '@nestjs/common';
import { Pinecone } from '@pinecone-database/pinecone';

@Injectable()
export class PineconeService {
  private client: Pinecone;
  private indexName = 'properties';

  constructor() {
    this.client = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY as string,
    });
  }

  async upsertProperty(property: {
    id: string;
    title: string;
    location: string;
    price: number;
  }) {
    const index = this.client.index(this.indexName);
    await index.upsert([
      {
        id: property.id,
        values: Array(1536).fill(0.1),
        metadata: {
          title: property.title,
          location: property.location,
          price: property.price,
        },
      },
    ]);
    return { success: true, message: 'Property indexed successfully' };
  }

  async searchSimilarProperties(query: string) {
    const index = this.client.index(this.indexName);
    const results = await index.query({
      vector: Array(1536).fill(0.1),
      topK: 10,
      includeMetadata: true,
    });
    return results.matches.map((match) => match.metadata);
  }
}