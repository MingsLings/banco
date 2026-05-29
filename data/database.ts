import * as SQLite from 'expo-sqlite';

export interface Categoria {
  id: number;
  nome: string;
}

export interface Tarefa {
  id: number;
  nome: string;
  categoriaId: number;
  categoriaNome?: string;
}

const DB_NAME = 'meubanco.db2';

export async function setupDatabase() {
    const db = await SQLite.openDatabaseAsync(DB_NAME);

    await db.execAsync(`
        PRAGMA foreign_keys = ON;`);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS categorias (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL
        );`);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS tarefas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            categoriaId INTEGER,
            FOREIGN KEY (categoriaId) REFERENCES categorias(id)
        );`);
        return db;
}

export const categoriaService = {
    async create(db: SQLite.SQLiteDatabase, nome: string) {
        return await db.runAsync('INSERT INTO categorias (nome) VALUES (?)', [nome]);
    },
    async getAll(db: SQLite.SQLiteDatabase): Promise<Categoria[]> { return await db.getAllAsync<Categoria>('SELECT * FROM categorias ORDER BY nome'); },

    async update(db: SQLite.SQLiteDatabase, id: number, novoNome: string) {
    return await db.runAsync('UPDATE categorias SET nome = ? WHERE id = ?', [novoNome, id]);},

    async delete(db: SQLite.SQLiteDatabase, id: number) {
        return await db.runAsync('DELETE FROM categorias WHERE id = ?', [id]);
    }
};
export const dbService = {
    async create(db: SQLite.SQLiteDatabase, nome: string, categoriaId: number) {
        return await db.runAsync('INSERT INTO tarefas (nome, categoriaId) VALUES (?, ?)', [nome, categoriaId]);
    },
    async getAll(db: SQLite.SQLiteDatabase): Promise<Tarefa[]> {
        return await db.getAllAsync<Tarefa>(`
            SELECT tarefas.id, tarefas.nome, tarefas.categoriaId, categorias.nome AS categoriaNome
            FROM tarefas
            INNER JOIN categorias ON tarefas.categoriaId = categorias.id
            ORDER BY tarefas.id DESC
        `);
    },
    async update(db: SQLite.SQLiteDatabase, id: number, novoNome: string, novaCategoriaId: number) {
        return await db.runAsync('UPDATE tarefas SET nome = ?, categoriaId = ? WHERE id = ?', [novoNome, novaCategoriaId, id]);
    },
    async delete(db: SQLite.SQLiteDatabase, id: number) {
        return await db.runAsync('DELETE FROM tarefas WHERE id = ?', [id]);
    }
};