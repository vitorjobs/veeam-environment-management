"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = require("./data-source");
async function runMigrations() {
    await data_source_1.AppDataSource.initialize();
    await data_source_1.AppDataSource.runMigrations();
    await data_source_1.AppDataSource.destroy();
}
runMigrations().catch((error) => {
    console.error('Falha ao executar migrations:', error);
    process.exit(1);
});
