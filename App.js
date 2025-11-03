import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Button,
  SafeAreaView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { LineChart } from 'react-native-svg-charts';

export default function App() {
  // Track selected currency
  const [currency, setCurrency] = useState('usd');

  // Store crypto data from API
  const [data, setData] = useState([]);

  // Show loading spinner while fetching
  const [loading, setLoading] = useState(true);

  // Show error message if fetch fails
  const [error, setError] = useState(false);

  // Fetch crypto data from CoinGecko API
  const fetchCrypto = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=10&page=1&sparkline=true`
      );
      const json = await res.json();
      setData(json); // Save data to state
    } catch (err) {
      setError(true); // Show error if something goes wrong
    }

    setLoading(false);
  }, [currency]);

  // Run fetchCrypto when currency changes
  useEffect(() => {
    fetchCrypto();
  }, [fetchCrypto]);

  return (
    <SafeAreaView style={styles.container}>
      {/* title */}
      <Text style={styles.title}>Crypto Tracker</Text>

      {/* Currency */}
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={currency}
          onValueChange={(value) => setCurrency(value)}
          style={styles.picker}
          dropdownIconColor="#000" // Black icon 
        >
          <Picker.Item label="USD" value="usd" color="#000" />
          <Picker.Item label="CAD" value="cad" color="#000" />
          <Picker.Item label="EUR" value="eur" color="#000" />
        </Picker>
      </View>

      {/* Show loading/error */}
      {loading ? (
        <ActivityIndicator size="large" color="#fff" />
      ) : error ? (
        <Text style={styles.error}>Failed to load data.</Text>
      ) : (
        // crypto list
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            // Get 24h change 
            const priceChange = item.price_change_24h?.toFixed(2);
            const percentChange = item.price_change_percentage_24h?.toFixed(2);
            const isUp = item.price_change_24h >= 0;

            // formatting the changes
            const changeText = `${isUp ? '+' : '−'}${Math.abs(percentChange)}%`;
            const dollarText = `${isUp ? '+' : '−'}$${Math.abs(priceChange)}`;

            return (
              <View style={styles.item}>
                {/* name and price */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>
                    {currency.toUpperCase()} {item.current_price}
                  </Text>
                </View>

                {/* on the right: graphs and changes */}
                <View style={{ alignItems: 'flex-end' }}>
                  <LineChart
                    style={{ height: 50, width: 100 }}
                    data={item.sparkline_in_7d?.price.slice(-24)}
                    svg={{ stroke: isUp ? 'lime' : 'red' }}
                    contentInset={{ top: 10, bottom: 10 }}
                  />
                  {/* change in $ and % */}
                  <Text style={[styles.change, { color: isUp ? 'lime' : 'red' }]}>
                    {dollarText} ({changeText})
                  </Text>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Refresh button to reload data */}
      <Button title="Refresh" onPress={fetchCrypto} color="#444" />
    </SafeAreaView>
  );
}

// App styling
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#000', 
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#fff',
  },
  pickerWrapper: {
    backgroundColor: '#fff', 
    borderRadius: 8,
    marginBottom: 16,
  },
  picker: {
    height: 50,
    color: '#000',
  },
  item: {
    flexDirection: 'row', 
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#333',
  },
  name: {
    fontSize: 18,
    color: '#fff',
  },
  price: {
    fontSize: 16,
    color: '#ccc',
  },
  change: {
    fontSize: 14,
    marginTop: 4,
  },
  error: {
    color: 'red',
    fontSize: 16,
    marginBottom: 12,
  },
});

