import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { useState, useEffect } from 'react';

interface Tarefa {
  id: number;
  nome: string;
}


export default function App() {
  const [banco, setBanco] = useState<SQLite.SQLiteDatabase | null>(null);
  const [tarefa, setTarefa] = useState<string>('');
  const [listaTarefas, setListaTarefas] = useState<Tarefa[]>([]);
  
  useEffect(() => {
    async function iniciarBanco(){
      const db = await SQLite.openDatabaseAsync('meubanco.db');
      //C
      await db.execAsync(
        `CREATE TABLE IF NOT EXISTS tarefas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL
        );`
      );
      setBanco(db);
      atualizarLista(db);
    }
    iniciarBanco();
  }, []);
  
  async function atualizarLista(db: SQLite.SQLiteDatabase) {
    //R
    const resultados = await db.getAllAsync<Tarefa>(
      `SELECT * FROM tarefas;`
    );
    setListaTarefas(resultados);
  }
  async function adicionarTarefa(){
    if (tarefa.trim() === '' || !banco) return;

    await banco.runAsync(`INSERT INTO tarefas (nome) VALUES (?);`, [tarefa]);
    setTarefa('');
    atualizarLista(banco);
  };

  return (
  <View style={styles.container}>
    <Text style={styles.title}>Gerenciador de Tarefas</Text>
    <View style={styles.inputContainer}>
      <TextInput style={styles.input} placeholder="O que precisa ser feito?" value={tarefa} onChangeText={setTarefa}/>
      <TouchableOpacity style={styles.button} onPress={adicionarTarefa}>
        <Text style={styles.buttonText}>Adicionar</Text>
      </TouchableOpacity>
    </View>
    <FlatList data={listaTarefas} keyExtractor={(item) => item.id.toString()} renderItem={({ item }) => (
      <View style={styles.tarefaItem}>
        <Text style={styles.tarefaText}>{item.nome}</Text>
      </View>
    )}/>
    <StatusBar style="auto" />
  </View>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  input: {
    width: '100%',
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    color: '#ffffff',
    placeholderTextColor: '#cccccc',
  },
  button: {
    backgroundColor: '#B00B69',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  buttonText: {
    color: '#000000',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#ffffff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  tarefaItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  tarefaText: {
    color: '#ffffff',
  },
});