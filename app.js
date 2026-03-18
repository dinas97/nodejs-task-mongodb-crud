const { MongoClient, ObjectId } = require('mongodb');

const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);

const dbName = 'users_data';
let users, idToFind;

async function connectDB() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    const db = client.db(dbName);
    users = db.collection('users');
  } catch (error) {
    console.log('❌ Error connecting to MongoDB:', error);
  }
}

async function insertOneUser(user) {
  try {
    const result = await users.insertOne(user);
    console.log(`🟢 Inserted one user: ${user.name}, ID: ${result.insertedId}`);
    idToFind = result.insertedId;
  } catch (error) {
    console.log('❌ Error inserting one user:', error);
  }
}

async function insertManyUsers(usersArray) {
  try {
    const result = await users.insertMany(usersArray);
    console.log(`🟢 Inserted ${result.insertedCount} users:`);
    usersArray.forEach((u, i) => {
      console.log(`${i + 1}- ${u.name}, Age: ${u.age}, City: ${u.city}`);
    });
  } catch (error) {
    console.log('❌ Error inserting many users:', error);
  }
}

async function findUsersByAge(age) {
  try {
    const results = await users.find({ age }).toArray();
    console.log(`🔍 Found ${results.length} users with age ${age}:`);
    results.forEach((u) => {
      console.log(`   - ${u.name}, City: ${u.city}, ID: ${u._id}`);
    });
  } catch (error) {
    console.log('❌ Error finding users by age:', error);
  }
}

async function findFirstThreeByAge(age, limitNumber) {
  try {
    const results = await users.find({ age }).limit(limitNumber).toArray();
    console.log(`🔍 First ${limitNumber} users with age ${age}:`);
    results.forEach((u) => {
      console.log(`   - ${u.name}, City: ${u.city}, ID: ${u._id}`);
    });
  } catch (error) {
    console.log('❌ Error finding first three users by age:', error);
  }
}

async function findUserById(id) {
  try {
    const user = await users.findOne({ _id: new ObjectId(id) });
    if (user) {
      console.log(`✅ User found by ID ${id}:`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Age: ${user.age}`);
      console.log(`   City: ${user.city}`);
      console.log(`   _id: ${user._id}`);
    } else {
      console.log(`⚠️ User not found with ID: ${id}`);
    }
  } catch (error) {
    console.log('❌ Error finding user by ID:', error);
  }
}

async function countUsersByAge(age) {
  try {
    const count = await users.countDocuments({ age });
    console.log(`🔢 Number of users with age ${age}: ${count}`);
  } catch (error) {
    console.log('❌ Error counting users by age:', error);
  }
}

async function updateOneUser(id, newName, ageIncrement) {
  try {
    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: { name: newName }, $inc: { age: ageIncrement } },
    );

    if (result.matchedCount === 0) {
      console.log(`⚠️ No user found with ID ${id} to update.`);
    } else {
      console.log(`✅ updateOne: Updated user with ID ${id}`);
      console.log(`   New name: ${newName}`);
      console.log(`   Age increased by: ${ageIncrement}`);
      console.log(`   Total modified documents: ${result.modifiedCount}`);
    }
  } catch (error) {
    console.log('❌ Error updating one user:', error);
  }
}

async function updateAllUsersAge(ageIncrement) {
  try {
    const result = await users.updateMany({}, { $inc: { age: ageIncrement } });
    console.log(
      `✅ updateMany: Increased age of all users by ${ageIncrement} years`,
    );
    console.log(`   Total modified documents: ${result.modifiedCount}`);
  } catch (error) {
    console.log('❌ Error updating all users age:', error);
  }
}

async function deleteOneUser(id) {
  try {
    const result = await users.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 1) {
      console.log(`✅ deleteOne: User with ID ${id} has been deleted`);
    } else {
      console.log(`⚠️ deleteOne: No user found with ID ${id}`);
    }
    console.log(`   Number of documents deleted: ${result.deletedCount}`);
  } catch (error) {
    console.log('❌ Error deleting one user:', error);
  }
}

async function deleteUsersByAge(age) {
  try {
    const result = await users.deleteMany({ age });
    if (result.deletedCount > 0) {
      console.log(`✅ deleteMany: Deleted all users with age ${age}`);
    } else {
      console.log(`⚠️ deleteMany: No users found with age ${age}`);
    }
    console.log(`   Number of documents deleted: ${result.deletedCount}`);
  } catch (error) {
    console.log('❌ Error deleting many users:', error);
  }
}

async function main() {
  await connectDB();

  console.log('\n--- Insert One User (1st) ---');
  await insertOneUser({ name: 'user1', age: 28, city: 'Tartous' });
  console.log('\n--- Insert One User (2nd) ---');
  await insertOneUser({ name: 'user2', age: 25, city: 'Damascus' });

  const manyUsers = [
    { name: 'user3', age: 27, city: 'Latakia' },
    { name: 'user4', age: 27, city: 'Homs' },
    { name: 'user5', age: 30, city: 'Cairo' },
    { name: 'user6', age: 27, city: 'Sharm El-Sheikh' },
    { name: 'user7', age: 27, city: 'Luxor' },
    { name: 'user8', age: 22, city: 'Tartous' },
    { name: 'user9', age: 25, city: 'Damascus' },
    { name: 'user10', age: 29, city: 'Cairo' },
    { name: 'user11', age: 27, city: 'Luxor' },
    { name: 'user12', age: 28, city: 'Sharm El-Sheikh' },
  ];

  console.log('\n--- Insert Many Users ---');
  await insertManyUsers(manyUsers);

  console.log('\n--- Find Users By Age 27 ---');
  await findUsersByAge(27);

  console.log('\n--- Find First Three Users By Age 27 ---');
  await findFirstThreeByAge(27, 3);

  console.log('\n--- Find User By ID ---');
  await findUserById(idToFind);

  console.log('\n--- Count Users By Age 27 ---');
  await countUsersByAge(27);

  console.log('\n--- Update One User ---');
  await updateOneUser(idToFind, 'UpdatedUser1', 3);

  console.log('\n--- Update All Users Age ---');
  await updateAllUsersAge(5);

  console.log('\n--- Delete One User ---');
  await deleteOneUser(idToFind);

  console.log('\n--- Delete Many Users By Age 27 ---');
  await deleteUsersByAge(27);

  await client.close();
  console.log('\n✅ MongoDB connection closed');
}

main();
