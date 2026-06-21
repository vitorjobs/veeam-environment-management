import { describe, it, expect } from 'vitest';
import { UserRole } from '../src/shared/enums/user-role.enum';

describe('UserRole', () => {
  it('define perfil analista backup para MVP', () => {
    expect(UserRole.ANALISTA_BACKUP).toBe('analista_backup');
  });

  it('inclui perfis MVP documentados', () => {
    const roles = Object.values(UserRole);
    expect(roles).toContain('administrador');
    expect(roles).toContain('gerente');
    expect(roles).toContain('cliente_visualizador');
    expect(roles).toContain('auditor');
  });
});
