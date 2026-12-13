import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Alert,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ScrollView,
} from 'react-native';

type Transaction = {
  id: string;
  title: string;
  amount: number;
  category: string;
  type: 'Income' | 'Expense';
};

const categories = ['Food', 'Travel', 'Shopping', 'Education', 'Other'];

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<'Income' | 'Expense'>('Expense');
  const [filter, setFilter] = useState('All');

  // Load saved transactions
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const savedData = await AsyncStorage.getItem('transactions');

        if (savedData !== null) {
          setTransactions(JSON.parse(savedData));
        }
      } catch (error) {
        console.log('Error loading transactions:', error);
      }
    };

    loadTransactions().finally(() => setIsLoaded(true));
  }, []);

  // Save transactions
  useEffect(() => {
    if (!isLoaded) return;

    const saveTransactions = async () => {
      try {
        await AsyncStorage.setItem(
          'transactions',
          JSON.stringify(transactions)
        );
      } catch (error) {
        console.log('Error saving transactions:', error);
      }
    };

    saveTransactions();
  }, [transactions, isLoaded]);

  const income = transactions
    .filter(item => item.type === 'Income')
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter(item => item.type === 'Expense')
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  // JSON export processing
  const exportJSON = () => {
  const jsonData = JSON.stringify(transactions, null, 2);

  Alert.alert('JSON Data', jsonData);
};
  const addTransaction = () => {
    if (!title.trim() || !amount || Number(amount) <= 0) {
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      title: title.trim(),
      amount: Number(amount),
      category,
      type,
    };

    setTransactions([newTransaction, ...transactions]);
    setTitle('');
    setAmount('');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(item => item.id !== id));
  };

  const filteredTransactions = transactions.filter(item => {
    return filter === 'All' || item.category === filter;
  });

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Expense Tracker</Text>
      <Text style={styles.subtitle}>Manage your money easily</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.whiteText}>Total Balance</Text>
        <Text style={styles.balance}>₹{balance.toFixed(2)}</Text>
      </View>

      <View style={styles.summary}>
        <View style={styles.incomeCard}>
          <Text style={styles.cardLabel}>Income</Text>
          <Text style={styles.income}>+ ₹{income.toFixed(2)}</Text>
        </View>

        <View style={styles.expenseCard}>
          <Text style={styles.cardLabel}>Expense</Text>
          <Text style={styles.expense}>- ₹{expenses.toFixed(2)}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Add Transaction</Text>

      <View style={styles.form}>
        <View style={styles.row}>
          {(['Expense', 'Income'] as const).map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.typeButton,
                type === item && styles.selectedType,
              ]}
              onPress={() => setType(item)}
            >
              <Text style={styles.buttonText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Enter description"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={styles.input}
          placeholder="Enter amount"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.label}>Select Category</Text>

        <View style={styles.categories}>
          {categories.map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                category === item && styles.selectedCategory,
              ]}
              onPress={() => setCategory(item)}
            >
              <Text style={styles.categoryText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.addButton} onPress={addTransaction}>
          <Text style={styles.addButtonText}>+ Add Transaction</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Transaction History</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {['All', ...categories].map(item => (
          <TouchableOpacity
            key={item}
            style={[
              styles.filterButton,
              filter === item && styles.selectedFilter,
            ]}
            onPress={() => setFilter(item)}
          >
            <Text style={styles.filterText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredTransactions}
        scrollEnabled={false}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No transactions yet</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.transaction}>
            <View>
              <Text style={styles.transactionTitle}>{item.title}</Text>
              <Text style={styles.transactionCategory}>
                {item.category} • {item.type}
              </Text>
            </View>

            <View>
              <Text
                style={{
                  color: item.type === 'Income' ? '#16A34A' : '#DC2626',
                  fontWeight: 'bold',
                }}
              >
                {item.type === 'Income' ? '+' : '-'} ₹{item.amount.toFixed(2)}
              </Text>
              <TouchableOpacity onPress={() => deleteTransaction(item.id)}>
                <Text style={styles.delete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* JSON Export Button */}
      <TouchableOpacity style={styles.addButton} onPress={exportJSON}>
        <Text style={styles.addButtonText}>Export JSON</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 18,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 35,
  },
  subtitle: {
    color: '#64748B',
    marginBottom: 20,
  },
  balanceCard: {
    backgroundColor: '#4338CA',
    padding: 25,
    borderRadius: 18,
  },
  whiteText: {
    color: 'white',
    fontSize: 16,
  },
  balance: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 10,
  },
  summary: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 18,
  },
  incomeCard: {
    flex: 1,
    backgroundColor: '#DCFCE7',
    padding: 17,
    borderRadius: 14,
  },
  expenseCard: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    padding: 17,
    borderRadius: 14,
  },
  cardLabel: {
    color: '#475569',
    fontWeight: '600',
  },
  income: {
    color: '#15803D',
    fontWeight: 'bold',
    marginTop: 8,
  },
  expense: {
    color: '#DC2626',
    fontWeight: 'bold',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172554',
    marginVertical: 15,
  },
  form: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 9,
    alignItems: 'center',
  },
  selectedType: {
    backgroundColor: '#C7D2FE',
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#3730A3',
  },
  input: {
    backgroundColor: '#F1F5F9',
    padding: 14,
    borderRadius: 9,
    marginTop: 13,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 15,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  categoryButton: {
    backgroundColor: '#E5E7EB',
    padding: 10,
    borderRadius: 8,
  },
  selectedCategory: {
    backgroundColor: '#C7D2FE',
  },
  categoryText: {
    color: '#3730A3',
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#4338CA',
    padding: 15,
    borderRadius: 10,
    marginTop: 18,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  filterButton: {
    backgroundColor: '#E5E7EB',
    padding: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  selectedFilter: {
    backgroundColor: '#4338CA',
  },
  filterText: {
    color: '#3730A3',
    fontWeight: '600',
  },
  transaction: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  transactionTitle: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  transactionCategory: {
    color: '#64748B',
    marginTop: 5,
  },
  delete: {
    color: '#DC2626',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 5,
  },
  empty: {
    textAlign: 'center',
    color: '#64748B',
    padding: 25,
  },
});