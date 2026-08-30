import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../database/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateProductDto } from '../dto/create-product.dto';

describe('ProductsService', () => {
  let service: ProductsService;
  let prismaService: any;
  let cloudinaryService: any;

  beforeEach(async () => {
    const prismaMock = {
      product: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };

    const cloudinaryMock = {
      uploadImage: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: CloudinaryService,
          useValue: cloudinaryMock,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    prismaService = module.get(PrismaService);
    cloudinaryService = module.get(CloudinaryService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return products ordered by createdAt desc', async () => {
      const mockProducts = [{ id: '1', name: 'Product 1' }, { id: '2', name: 'Product 2' }];
      prismaService.product.findMany.mockResolvedValue(mockProducts);

      const result = await service.findAll();

      expect(prismaService.product.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual(mockProducts);
    });
  });

  describe('findById', () => {
    it('should return product by ID', async () => {
      const mockProduct = { id: '1', name: 'Product 1' };
      prismaService.product.findUnique.mockResolvedValue(mockProduct);

      const result = await service.findById('1');

      expect(prismaService.product.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(mockProduct);
    });

    it('should return null for non-existent ID', async () => {
      prismaService.product.findUnique.mockResolvedValue(null);

      const result = await service.findById('999');

      expect(prismaService.product.findUnique).toHaveBeenCalledWith({
        where: { id: '999' },
      });
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create product without image', async () => {
      const createDto: CreateProductDto = { name: 'Test Product', price: 100 } as any;
      const createdProduct = { id: '1', ...createDto, image: undefined };
      
      prismaService.product.create.mockResolvedValue(createdProduct);

      const result = await service.create(createDto);

      expect(cloudinaryService.uploadImage).not.toHaveBeenCalled();
      expect(prismaService.product.create).toHaveBeenCalledWith({
        data: { ...createDto, image: undefined },
      });
      expect(result).toEqual(createdProduct);
    });

    it('should create product with image uploaded to Cloudinary', async () => {
      const createDto: CreateProductDto = { name: 'Test Product', price: 100 } as any;
      const mockFile = { originalname: 'test.jpg' } as Express.Multer.File;
      const mockUploadResult = { secure_url: 'https://cloudinary.com/image.jpg' };
      const createdProduct = { id: '1', ...createDto, image: mockUploadResult.secure_url };
      
      cloudinaryService.uploadImage.mockResolvedValue(mockUploadResult);
      prismaService.product.create.mockResolvedValue(createdProduct);

      const result = await service.create(createDto, mockFile);

      expect(cloudinaryService.uploadImage).toHaveBeenCalledWith(mockFile);
      expect(prismaService.product.create).toHaveBeenCalledWith({
        data: { ...createDto, image: mockUploadResult.secure_url },
      });
      expect(result).toEqual(createdProduct);
    });

    it('should pass DTO fields correctly to prisma', async () => {
      const createDto: CreateProductDto = { name: 'Test Product', price: 100, description: 'Test desc' } as any;
      const createdProduct = { id: '1', ...createDto };
      
      prismaService.product.create.mockResolvedValue(createdProduct);

      const result = await service.create(createDto);

      expect(prismaService.product.create).toHaveBeenCalledWith({
        data: { ...createDto, image: undefined },
      });
      expect(result).toEqual(createdProduct);
    });
  });
});
