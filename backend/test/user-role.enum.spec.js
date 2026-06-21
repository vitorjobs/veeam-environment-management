"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const user_role_enum_1 = require("../src/shared/enums/user-role.enum");
(0, vitest_1.describe)('UserRole', () => {
    (0, vitest_1.it)('define perfil analista backup para MVP', () => {
        (0, vitest_1.expect)(user_role_enum_1.UserRole.ANALISTA_BACKUP).toBe('analista_backup');
    });
    (0, vitest_1.it)('inclui perfis MVP documentados', () => {
        const roles = Object.values(user_role_enum_1.UserRole);
        (0, vitest_1.expect)(roles).toContain('administrador');
        (0, vitest_1.expect)(roles).toContain('gerente');
        (0, vitest_1.expect)(roles).toContain('cliente_visualizador');
        (0, vitest_1.expect)(roles).toContain('auditor');
    });
});
