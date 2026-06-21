"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const http_exception_filter_1 = require("../src/shared/filters/http-exception.filter");
const common_1 = require("@nestjs/common");
(0, vitest_1.describe)('HttpExceptionFilter', () => {
    (0, vitest_1.it)('formata excecoes HTTP em PT-BR', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const json = vitest_1.vi.fn();
        const status = vitest_1.vi.fn().mockReturnValue({ json });
        const host = {
            switchToHttp: () => ({
                getResponse: () => ({ status }),
            }),
        };
        filter.catch(new common_1.BadRequestException('Dados invalidos.'), host);
        (0, vitest_1.expect)(status).toHaveBeenCalledWith(400);
        (0, vitest_1.expect)(json).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
            statusCode: 400,
            message: 'Dados invalidos.',
        }));
    });
});
