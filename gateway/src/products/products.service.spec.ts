import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { HttpClientService } from '../services/http-client.service';
import { GatewayTimeoutException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let httpClientService: any;
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(async () => {
    originalEnv = process.env;
    process.env = { ...originalEnv, PRODUCT_SERVICE_URL: 'http://product-service:3002' };

    const httpClientMock = {
      request: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: HttpClientService,
          useValue: httpClientMock,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    httpClientService = module.get(HttpClientService);
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should call httpClient with correct URL and forward request ID', async () => {
      const mockResponse = { json: jest.fn().mockResolvedValue([]) };
      httpClientService.request.mockResolvedValue(mockResponse);

      await service.findAll('req-123');

      expect(httpClientService.request).toHaveBeenCalledWith(
        'http://product-service:3002/products',
        { headers: { 'X-Request-ID': 'req-123' } },
      );
    });

    it('should return parsed JSON response', async () => {
      const expectedData = [{ id: '1', name: 'Product 1' }];
      const mockResponse = { json: jest.fn().mockResolvedValue(expectedData) };
      httpClientService.request.mockResolvedValue(mockResponse);

      const result = await service.findAll('req-123');

      expect(mockResponse.json).toHaveBeenCalled();
      expect(result).toEqual(expectedData);
    });
  });

  describe('findById', () => {
    it('should include ID in URL', async () => {
      const expectedData = { id: '1', name: 'Product 1' };
      const mockResponse = { json: jest.fn().mockResolvedValue(expectedData) };
      httpClientService.request.mockResolvedValue(mockResponse);

      const result = await service.findById('1', 'req-123');

      expect(httpClientService.request).toHaveBeenCalledWith(
        'http://product-service:3002/products/1',
        { headers: { 'X-Request-ID': 'req-123' } },
      );
      expect(result).toEqual(expectedData);
    });
  });

  describe('create', () => {
    it('should send POST with JSON body and request ID header', async () => {
      const body = { name: 'New Product' };
      const expectedData = { id: '1', name: 'New Product' };
      const mockResponse = { json: jest.fn().mockResolvedValue(expectedData) };
      httpClientService.request.mockResolvedValue(mockResponse);

      const result = await service.create(body, 'req-123');

      expect(httpClientService.request).toHaveBeenCalledWith(
        'http://product-service:3002/products',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': 'req-123',
          },
          body: JSON.stringify(body),
        },
      );
      expect(result).toEqual(expectedData);
    });
  });

  describe('Error handling', () => {
    it('should propagate GatewayTimeoutException from httpClient', async () => {
      const timeoutException = new GatewayTimeoutException('Downstream service timed out');
      httpClientService.request.mockRejectedValue(timeoutException);

      await expect(service.findAll('req-123')).rejects.toThrow(GatewayTimeoutException);
      await expect(service.findAll('req-123')).rejects.toThrow('Downstream service timed out');
    });
  });
});
