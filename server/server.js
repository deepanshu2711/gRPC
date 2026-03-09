import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const packageDef = protoLoader.loadSync("proto/user.proto", {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
});

const calculatorPackageDef = protoLoader.loadSync("proto/calculator.proto", {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
});

const grpcObject = grpc.loadPackageDefinition(packageDef);
const grpcCalculatorObject = grpc.loadPackageDefinition(calculatorPackageDef);
const calculatorPackage = grpcCalculatorObject.calculator;
const userPackage = grpcObject.user;

function getUser(call, callback) {
  console.log("GetUser invoked");

  const userId = call.request.id;

  callback(null, {
    id: userId,
    name: "Deepanshu",
  });
}

function getManyUsers(call, _) {
  console.log("Get many users was invoked");
  for (let i = 0; i < 10; i++) {
    call.write({
      id: i,
      name: "Deepanshu",
    });
  }
  call.end();
}

function GetUsersClientStreaming(call, callback) {
  console.log("GetUsersClientStreaming invoked");

  let users = [];

  call.on("data", (request) => {
    console.log("Received user id:", request.id);
    users.push(request.id);
  });

  call.on("end", () => {
    console.log("Client finished sending");

    callback(null, {
      id: users.length,
      name: "Deepanshu",
    });
  });

  call.on("error", (err) => {
    console.error(err);
  });
}

function GetEveryUser(call) {
  console.log("GetEveryUser invoked");

  call.on("data", (request) => {
    console.log("Received user id:", request.id);

    call.write({
      id: request.id,
      name: `User ${request.id}`,
    });
  });

  call.on("end", () => {
    console.log("Client finished sending");
    call.end();
  });

  call.on("error", (err) => {
    console.error(err);
  });
}

function sum(call, callback) {
  console.log("sum function invoked");

  const x = call.request.x;
  const y = call.request.y;

  callback(null, {
    z: x + y,
  });
}

function main() {
  const server = new grpc.Server();

  server.addService(userPackage.UserService.service, {
    GetUser: getUser,
    GetManyUsers: getManyUsers,
    GetUsersClientStreaming: GetUsersClientStreaming,
    GetEveryUser: GetEveryUser,
  });

  server.addService(calculatorPackage.CalculatorService.service, {
    GetSum: sum,
  });

  server.bindAsync(
    "localhost:50051",
    grpc.ServerCredentials.createInsecure(),
    () => {
      console.log("Server running on port 50051");
      server.start();
    },
  );
}

main();
