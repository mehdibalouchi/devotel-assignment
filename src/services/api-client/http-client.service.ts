import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

@Injectable()
export class HttpClientService {
  private readonly logger = new Logger(HttpClientService.name);
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async retryableGet<T>(
    url: string,
    maxRetries: number = 3,
    retryDelay: number = 1000,
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.debug(`Attempting to fetch ${url} (attempt ${attempt}/${maxRetries})`);
        return await this.get<T>(url);
      } catch (error) {
        lastError = error as Error;
        this.logger.warn(
          `Attempt ${attempt}/${maxRetries} failed for ${url}: ${error.message}`
        );

        if (attempt < maxRetries) {
          await this.delay(retryDelay * attempt);
        }
      }
    }

    this.logger.error(`All ${maxRetries} attempts failed for ${url}`);
    throw lastError;
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use(
      (config) => {
        this.logger.debug(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('Request interceptor error:', error);
        return Promise.reject(error);
      },
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        this.logger.debug(
          `Response received from ${response.config.url} with status ${response.status}`
        );
        return response;
      },
      (error) => {
        if (error.response) {
          this.logger.error(
            `HTTP Error: ${error.response.status} - ${error.response.data?.message || error.message}`
          );
        } else if (error.request) {
          this.logger.error('Network Error: No response received', error.message);
        } else {
          this.logger.error('Request Error:', error.message);
        }
        return Promise.reject(error);
      },
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}