import path from "path";
import MiniCssExtractPlugin from "mini-css-extract-plugin";

export default {
        mode: "development",
        entry: "./src/index.js",

        output: {
                    path: path.resolve("public"),
                    filename: "bundle.js"
                },

        module: {
                    rules: [
                                    {
                                                        test: /\.css$/,
                                                        use: [
                                                                                MiniCssExtractPlugin.loader,
                                                                                "css-loader"
                                                                            ]
                                                    }
                                ]
                },

        plugins: [
                    new MiniCssExtractPlugin({
                                    filename: "bundle.css"
                                })
                ]
};

