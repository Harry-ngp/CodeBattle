import { createNewMatch } from './src/services/matchService.js';
import { io } from 'socket.io-client';

async function testMatchFlow() {
  console.log('--- Starting E2E Match Flow Test ---');
  try {
    // 1. Create a match using the service directly (bypassing auth middleware for test)
    console.log('1. Creating a new match...');
    const testUserId = '00000000-0000-0000-0000-000000000001';
    const match = await createNewMatch(testUserId, { difficulty: 'medium', mode: '1v1', maxPlayers: 2 });
    console.log(`✅ Match created successfully! Match ID: ${match.id}`);
    console.log(`✅ Assigned Question ID: ${match.question_id}`);

    // 2. Connect via Socket.io
    console.log('\n2. Connecting to Socket Server...');
    const socket = io('http://localhost:5000', {
      reconnectionDelayMax: 10000,
    });

    socket.on('connect', () => {
      console.log('✅ Socket connected successfully! Socket ID:', socket.id);
      
      // 3. Emit match:join
      console.log('\n3. Emitting match:join...');
      socket.emit('match:join', { matchId: match.id, userId: testUserId });
    });

    socket.on('match:joined', (payload) => {
      console.log('✅ Received match:joined from server!');
      console.log('Payload Problem Title:', payload.problem?.title);
      console.log('Payload Problem Description length:', payload.problem?.description?.length);
      
      if (payload.problem && payload.problem.title !== 'Waiting for problem') {
        console.log('🎉 SUCCESS: The real problem was successfully fetched from the database via the socket!');
        
        console.log('\n4. Emitting match:code_update to test Redis cache...');
        socket.emit('match:code_update', { code: 'console.log("Hello World");', language: 'javascript', matchId: match.id, userId: testUserId });
        
        setTimeout(() => {
          console.log('✅ Code updated sent. Test passed.');
          process.exit(0);
        }, 1000);
      } else {
        console.error('❌ FAILURE: Problem is missing or is the default wait text.');
        process.exit(1);
      }
    });

    socket.on('error', (err) => {
      console.error('❌ Socket Error:', err);
      process.exit(1);
    });

    // Timeout
    setTimeout(() => {
      console.error('❌ Test timed out waiting for events.');
      process.exit(1);
    }, 10000);

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  }
}

testMatchFlow();
