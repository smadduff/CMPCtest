import { User } from '../src/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('User Entity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash password when password is changed', async () => {
      const mockUser = {
        password: 'newPassword',
        changed: jest.fn().mockReturnValue(true),
      } as unknown as User;

      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedNewPassword');

      await User.hashPassword(mockUser);

      expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(bcrypt.hash).toHaveBeenCalledWith('newPassword', 'salt');
      expect(mockUser.password).toBe('hashedNewPassword');
    });

    it('should not hash password when password is not changed', async () => {
      const mockUser = {
        password: 'existingPassword',
        changed: jest.fn().mockReturnValue(false),
      } as unknown as User;

      await User.hashPassword(mockUser);

      expect(bcrypt.genSalt).not.toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(mockUser.password).toBe('existingPassword');
    });
  });

  describe('validatePassword', () => {
    it('should return true when password matches', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const mockUserInstance = {
        password: 'hashedPassword',
      };

      const validatePassword = User.prototype.validatePassword.bind(mockUserInstance);
      const result = await validatePassword('correctPassword');

      expect(bcrypt.compare).toHaveBeenCalledWith('correctPassword', 'hashedPassword');
      expect(result).toBe(true);
    });

    it('should return false when password does not match', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const mockUserInstance = {
        password: 'hashedPassword',
      };

      const validatePassword = User.prototype.validatePassword.bind(mockUserInstance);
      const result = await validatePassword('wrongPassword');

      expect(bcrypt.compare).toHaveBeenCalledWith('wrongPassword', 'hashedPassword');
      expect(result).toBe(false);
    });
  });
});
