import axios from "axios";

const API = axios.create({
  baseURL: "http://simpleapplication-env.eba-z7mdprfx.ap-southeast-2.elasticbeanstalk.com/api",
});

export default API;
