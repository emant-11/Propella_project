import { Injectable } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class SearchService {
  private readonly client: Client;

  constructor() {
    this.client = new Client({
      node: process.env.ELASTICSEARCH_NODE || 'https://localhost:9200',
      auth: {
        username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
        password: process.env.ELASTICSEARCH_PASSWORD || 'IQK0dMFn3UP4XVh_QyXx',
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  // Basic search
  async searchProperties(query: string) {
    const result = await this.client.search({
      index: 'properties',
      query: {
        multi_match: {
          query,
          fields: ['title', 'location'],
        },
      },
    });
    return result.hits.hits.map((hit) => hit._source);
  }

  // Autocomplete search
  async autocomplete(query: string) {
    const result = await this.client.search({
      index: 'properties',
      query: {
        match_phrase_prefix: {
          title: {
            query,
            max_expansions: 10,
          },
        },
      },
    });
    return result.hits.hits.map((hit) => hit._source);
  }

  // Fuzzy search
  async fuzzySearch(query: string) {
    const result = await this.client.search({
      index: 'properties',
      query: {
        fuzzy: {
          title: {
            value: query,
            fuzziness: 'AUTO',
          },
        },
      },
    });
    return result.hits.hits.map((hit) => hit._source);
  }
}