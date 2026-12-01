// The same fictional users and products as in server/database.js
export const passwords = { Anna: 'anna-demo', Bo: 'bo-demo' };

export async function findProduct(apiClient, productName) {
  const response = await apiClient.get('/api/products');
  const products = await response.json();
  const product = products.find(({ name }) => name === productName);
  if (!product) throw new Error(`There is no product called "${productName}"`);
  return product;
}
