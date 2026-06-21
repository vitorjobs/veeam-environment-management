import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

@Injectable()
export class CredentialVaultService {
  constructor(private readonly configService: ConfigService) {}

  encrypt(secret: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();

    return [
      'v1',
      iv.toString('base64'),
      tag.toString('base64'),
      encrypted.toString('base64'),
    ].join(':');
  }

  decrypt(payload: string): string {
    const [version, iv, tag, encrypted] = payload.split(':');

    if (version !== 'v1' || !iv || !tag || !encrypted) {
      throw new Error('Formato de credencial invalido.');
    }

    const decipher = createDecipheriv('aes-256-gcm', this.getKey(), Buffer.from(iv, 'base64'));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));

    return Buffer.concat([
      decipher.update(Buffer.from(encrypted, 'base64')),
      decipher.final(),
    ]).toString('utf8');
  }

  mask(username: string | null | undefined, endpoint: string): string {
    if (!username) {
      return endpoint;
    }

    return `${username}@${endpoint}`;
  }

  private getKey(): Buffer {
    const keyMaterial = this.configService.get<string>(
      'CREDENTIAL_ENCRYPTION_KEY',
      'dev-credential-key-change-me',
    );

    return createHash('sha256').update(keyMaterial).digest();
  }
}
