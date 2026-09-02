import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import * as nodemailer from 'nodemailer';

jest.mock('nodemailer');

describe('EmailService', () => {
  let service: EmailService;
  let mockSendMail: jest.Mock;

  beforeEach(async () => {
    mockSendMail = jest.fn().mockResolvedValue({});
    
    // Mock the createTransport function to return an object with our mocked sendMail
    (nodemailer.createTransport as jest.Mock).mockReturnValue({
      sendMail: mockSendMail,
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [EmailService],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendOtpEmail', () => {
    it('should send an OTP email successfully', async () => {
      const email = 'test@example.com';
      const otp = '123456';
      const expiresIn = 300; // 5 minutes in seconds

      await service.sendOtpEmail(email, otp, expiresIn);

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      expect(mockSendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'CampusMart verification code',
          text: expect.stringContaining(otp),
        }),
      );
    });

    it('should throw an error if sending fails', async () => {
      mockSendMail.mockRejectedValueOnce(new Error('SMTP error'));

      await expect(service.sendOtpEmail('test@example.com', '123456', 300)).rejects.toThrow('SMTP error');
    });
  });

  describe('sendOrderConfirmationEmail', () => {
    it('should send an order confirmation email successfully', async () => {
      const email = 'test@example.com';
      const orderData = { orderId: 'ord_123', totalPrice: 2500 }; // $25.00

      await service.sendOrderConfirmationEmail(email, orderData);

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      expect(mockSendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Order Confirmation - Flowgate',
          html: expect.stringContaining('ord_123'),
        }),
      );
    });
  });
});
