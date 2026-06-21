import { describe, it, expect, vi } from 'vitest';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { BadRequestException, ArgumentsHost } from '@nestjs/common';

describe('HttpExceptionFilter', () => {
  it('formata excecoes HTTP em PT-BR', () => {
    const filter = new HttpExceptionFilter();
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });

    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(new BadRequestException('Dados invalidos.'), host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'Dados invalidos.',
      }),
    );
  });
});
