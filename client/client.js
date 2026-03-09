import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const packageDef = protoLoader.loadSync("proto/user.proto");
const calculatorPackageDef = protoLoader.loadSync("proto/calculator.proto");

const grpcCalculatorObject = grpc.loadPackageDefinition(calculatorPackageDef);
const calculatorPackage = grpcCalculatorObject.calculator;

const grpcObject = grpc.loadPackageDefinition(packageDef);
const userPackage = grpcObject.user;

const client = new userPackage.UserService(
  "localhost:50051",
  grpc.credentials.createInsecure(),
);

const calculatorClient = new calculatorPackage.CalculatorService(
  "localhost:50051",
  grpc.credentials.createInsecure(),
);

client.GetUser({ id: 1 }, (err, response) => {
  if (err) {
    console.error(err);
    return;
  }

  console.log("User:", response);
});

// const call = client.GetManyUsers({ id: 1 });
//
// call.on("data", (user) => {
//   console.log("User:", user);
// });
//
// call.on("end", () => {
//   console.log("All users received");
// });
//
// call.on("error", (err) => {
//   console.error(err);
// });
//
// const call = client.GetUsersClientStreaming((err, response) => {
//   if (err) {
//     console.error(err);
//     return;
//   }
//
//   console.log("Server Response:", response);
// });
//
// // Send multiple messages
// call.write({ id: 1 });
// call.write({ id: 2 });
// call.write({ id: 3 });
// call.write({ id: 4 });
//
// // Tell server we are done
// call.end();

const call = client.GetEveryUser();

call.on("data", (response) => {
  console.log("Server Response:", response);
});

call.on("end", () => {
  console.log("Server finished sending");
});

call.on("error", (err) => {
  console.error(err);
});

// Send multiple requests
call.write({ id: 1 });
call.write({ id: 2 });
call.write({ id: 3 });
call.write({ id: 4 });

// End stream
call.end();

calculatorClient.GetSum({ x: 5, y: 3 }, (err, res) => {
  console.log("Sum:", res.z);
});
