import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Input from "../shared/Input";
import Layout from "../shared/Layout";
import UserContext from "../context/UserProvider";

function Register() {
  const { HandleRegister } = useContext(UserContext);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [email, setemail] = useState("");
  const [image, setImage] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    console.log("name:", name);
    console.log("phone:", phone);
    console.log("password:", password);
    console.log("email:", email);
    console.log("image:", image);
    console.log("username:", username);
  }, [name, phone, password, email, image, username]);

  const Submit = (e) => {
    e.preventDefault();

    console.log("Appending values to formdata..");
    const formData = new FormData();

    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("username", username);
    formData.append("password", password);

    if (image) {
      formData.append("image", image);
    }

    HandleRegister(formData);
  };
  return (
    <Layout>
      <div className=" bg-black min-h-screen">
        <div>Register</div>

        <div className=" flex justify-center flex-col items-center  ">
          <form
            onSubmit={Submit}
            action=""
            className="w-1/2 border-2 border-white p-4 flex flex-col gap-4 rounded-md"
          >
            <Input
              type={"text"}
              placeholder={"Name"}
              value={name}
              setter={setName}
            />
            <Input
              type={"text"}
              placeholder={"Phone"}
              value={phone}
              setter={setPhone}
            />
            <Input
              type={"text"}
              placeholder={"Address"}
              value={username}
              setter={setUsername}
            />
            <Input
              type={"email"}
              placeholder={"Email"}
              value={email}
              setter={setemail}
            />
            <Input
              type={"password"}
              placeholder={"Password"}
              value={password}
              setter={setPassword}
            />
            <Input type={"file"} value={image} setter={setImage} />
            <div className="flex justify-center items-center mt-3">
              <button
                type="submit"
                className=" p-2 flex justify-center items-center bg-white text-black rounded-md"
              >
                Submit
              </button>
            </div>
            <p className="text-center text-sm text-gray-300">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-white underline">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default Register;
