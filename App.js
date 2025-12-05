\
    import React, { useEffect, useState } from 'react';
    import { Text, View, Button, TextInput, FlatList, TouchableOpacity, Platform } from 'react-native';
    import * as SecureStore from 'expo-secure-store';
    import axios from 'axios';
    import { createClient } from '@supabase/supabase-js';
    import { NavigationContainer } from '@react-navigation/native';
    import { createNativeStackNavigator } from '@react-navigation/native-stack';

    const SUPABASE_URL = 'https://your-project.supabase.co';
    const SUPABASE_ANON_KEY = 'your-public-anon-key';
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const BACKEND_URL = 'http://localhost:4000'; // replace with deployed URL when ready

    const Stack = createNativeStackNavigator();

    function SignInScreen({ navigation }) {
      const [email, setEmail] = useState('');
      const [password, setPassword] = useState('');

      async function signUp() {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return alert(error.message);
        alert('Check your email to confirm sign up');
      }

      async function signIn() {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return alert(error.message);
        const session = data.session;
        await SecureStore.setItemAsync('supabase_session', session.access_token);
        navigation.replace('Dashboard');
      }

      return (
        <View style={{ padding: 20, paddingTop: Platform.OS === 'ios' ? 60 : 20 }}>
          <TextInput placeholder=\"Email\" value={email} onChangeText={setEmail} style={{borderWidth:1,marginBottom:10,padding:8}}/>
          <TextInput placeholder=\"Password\" value={password} onChangeText={setPassword} secureTextEntry style={{borderWidth:1,marginBottom:10,padding:8}}/>
          <Button title=\"Sign In\" onPress={signIn}/>
          <View style={{height:10}}/>
          <Button title=\"Sign Up\" onPress={signUp}/>
        </View>
      );
    }

    function Dashboard({ navigation }) {
      const [tasks, setTasks] = useState([]);
      const [loading, setLoading] = useState(false);

      async function fetchTasks() {
        setLoading(true);
        const token = await SecureStore.getItemAsync('supabase_session');
        if (!token) return navigation.replace('SignIn');
        try {
          const res = await axios.get(`${BACKEND_URL}/api/my-tasks`, { headers: { Authorization: `Bearer ${token}` } });
          setTasks(res.data.tasks);
        } catch (e) {
          console.log(e);
          alert('Error fetching tasks');
        } finally { setLoading(false); }
      }

      useEffect(() => {
        const unsub = navigation.addListener('focus', fetchTasks);
        return unsub;
      }, [navigation]);

      return (
        <View style={{ padding: 20 }}>
          <Button title=\"Create Task\" onPress={() => navigation.navigate('CreateTask')} />
          <View style={{height:10}}/>
          {loading ? <Text>Loading...</Text> : (
            <FlatList data={tasks} keyExtractor={(i)=>i.id} renderItem={({item}) => (
              <TouchableOpacity onPress={() => navigation.navigate('Task', { id: item.id })}>
                <View style={{borderWidth:1,padding:12,marginBottom:8}}>
                  <Text style={{fontWeight:'bold'}}>{item.instruction}</Text>
                  <Text>Status: {item.status}</Text>
                </View>
              </TouchableOpacity>
            )}/>
          )}
        </View>
      );
    }

    function CreateTask({ navigation }) {
      const [instruction, setInstruction] = useState('');
      async function createTask() {
        const token = await SecureStore.getItemAsync('supabase_session');
        if (!token) return navigation.replace('SignIn');
        try {
          await axios.post(`${BACKEND_URL}/api/tasks`, { instruction }, { headers: { Authorization: `Bearer ${token}` } });
          alert('Task queued');
          navigation.goBack();
        } catch (e) {
          console.error(e);
          alert('Error creating task');
        }
      }
      return (
        <View style={{ padding: 20 }}>
          <TextInput placeholder=\"Tell the assistant what to do...\" value={instruction} onChangeText={setInstruction} style={{height:120,borderWidth:1,padding:10}} multiline/>
          <View style={{height:10}}/>
          <Button title=\"Create Task\" onPress={createTask}/>
        </View>
      );
    }

    function TaskScreen({ route }) {
      const { id } = route.params;
      const [task, setTask] = useState(null);

      useEffect(() => {
        (async () => {
          const token = await SecureStore.getItemAsync('supabase_session');
          if (!token) return;
          try {
            const res = await axios.get(`${BACKEND_URL}/api/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setTask(res.data.task);
          } catch (e) { console.error(e); }
        })();
      }, []);

      if (!task) return <Text style={{padding:20}}>Loading...</Text>;

      return (
        <View style={{padding:20}}>
          <Text style={{fontWeight:'bold'}}>{task.instruction}</Text>
          <Text>Status: {task.status}</Text>
          <Text>Result: {JSON.stringify(task.result || task.error)}</Text>
        </View>
      );
    }

    export default function App() {
      return (
        <NavigationContainer>
          <Stack.Navigator initialRouteName=\"SignIn\">
            <Stack.Screen name=\"SignIn\" component={SignInScreen} />
            <Stack.Screen name=\"Dashboard\" component={Dashboard} />
            <Stack.Screen name=\"CreateTask\" component={CreateTask} />
            <Stack.Screen name=\"Task\" component={TaskScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      );
    }
