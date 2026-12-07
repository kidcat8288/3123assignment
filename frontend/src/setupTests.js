import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// react-router needs these and the old jsdom from CRA does not have them
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
