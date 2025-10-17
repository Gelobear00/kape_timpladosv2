// Admin Products Management JavaScript
// Handles the Products tab in the admin interface

let adminProducts = [];
let adminCategories = [];
let adminSizes = [];

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadAdminProducts();
    loadAdminCategories();
    loadAdminSizes();
    setupAdminEventListeners();
});

// Load products for admin table view
async function loadAdminProducts() {
    try {
        const response = await fetch('db/products_getAll.php');
        const data = await response.json();
        adminProducts = data.products || data;
        renderAdminProducts();
        updateCategoryFilter();
    } catch (error) {
        console.error('Error loading products:', error);
        showAdminToast('Error loading products', 'error');
    }
}

// Load categories for admin
async function loadAdminCategories() {
    try {
        const response = await fetch('db/categories_getAll.php');
        adminCategories = await response.json();
        updateCategoryFilter();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load sizes for admin
async function loadAdminSizes() {
    try {
        const response = await fetch('db/sizes_getAll.php');
        adminSizes = await response.json();
    } catch (error) {
        console.error('Error loading sizes:', error);
    }
}

// Render products in admin table
function renderAdminProducts() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (adminProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <div style="font-size: 48px; margin-bottom: 12px;">📦</div>
                        No products found
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = adminProducts.map(product => {
        const productSizes = product.sizes || [];
        const sizesText = productSizes.length > 0 
            ? productSizes.map(s => `${s.sizeName}: ₱${s.price}`).join(', ')
            : 'No sizes';

        return `
            <tr>
                <td>
                    <div class="product-image-small">
                        ${product.image_url ? 
                            `<img src="${product.image_url}" alt="${product.productName || 'Unknown Product'}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">` : 
                            ''
                        }
                        <div style="display: ${product.image_url ? 'none' : 'flex'}; width: 40px; height: 40px; background: #f5f5f5; border-radius: 4px; align-items: center; justify-content: center; font-size: 12px; color: #999;">📦</div>
                    </div>
                </td>
                <td>
                    <div class="product-info">
                        <strong>${product.productName}</strong>
                        <small class="text-muted">ID: ${product.productID}</small>
                    </div>
                </td>
                <td>${product.categoryName || 'Unknown'}</td>
                <td>
                    <div class="sizes-info">${sizesText}</div>
                </td>
                <td>
                    <span class="status-badge ${product.isActive ? 'active' : 'inactive'}">
                        ${product.isActive ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>${new Date(product.created_at || Date.now()).toLocaleString()}</td>
                <td>
                    <button class="btn-small btn-primary" onclick="editAdminProduct(${product.productID})">
                        <ion-icon name="create-outline"></ion-icon>
                        Edit
                    </button>
                    <button class="btn-small btn-danger" onclick="deleteAdminProduct(${product.productID})">
                        <ion-icon name="trash-outline"></ion-icon>
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Update category filter dropdown
function updateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (!categoryFilter) return;

    categoryFilter.innerHTML = '<option value="">All Categories</option>' +
        adminCategories.map(cat => `<option value="${cat.categoryID}">${cat.categoryName}</option>`).join('');
}

// Setup event listeners
function setupAdminEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', filterAdminProducts);
    }

    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterAdminProducts);
    }
}

// Filter products
function filterAdminProducts() {
    const searchTerm = document.getElementById('productSearch')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';

    if (!categoryFilter && !searchTerm) {
        renderAdminProducts();
        return;
    }

    let filteredProducts = adminProducts;

    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product => 
            product.productName.toLowerCase().includes(searchTerm)
        );
    }

    if (categoryFilter) {
        filteredProducts = filteredProducts.filter(product => 
            product.categoryID == categoryFilter
        );
    }

    // Temporarily replace products array for rendering
    const originalProducts = adminProducts;
    adminProducts = filteredProducts;
    renderAdminProducts();
    adminProducts = originalProducts;
}

// Add Category Modal
function showAddCategoryModal() {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can add categories', 'warning');
        return;
    }

    // Create modal
    const modal = document.createElement('div');
    modal.id = 'addCategoryModal';
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;
    `;
    modal.innerHTML = `
        <div class="modal-content" style="background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 90%;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>Add New Category</h3>
                <span class="close" onclick="closeAddCategoryModal()" style="cursor: pointer; font-size: 24px; font-weight: bold;">&times;</span>
            </div>
            <form id="addCategoryForm">
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="categoryNameInput">Category Name:</label>
                    <input type="text" id="categoryNameInput" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" onclick="closeAddCategoryModal()" class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button type="submit" class="btn-primary" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Category</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);

    // Handle submit
    document.getElementById('addCategoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('categoryNameInput').value.trim();
        if (!name) {
            showAdminToast('Please enter a category name', 'error');
            return;
        }
        closeAddCategoryModal();
        await addAdminCategory(name);
    });
}

function closeAddCategoryModal() {
    const modal = document.getElementById('addCategoryModal');
    if (modal) modal.remove();
}

// Add Size Modal
function showAddSizeModal() {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can add sizes', 'warning');
        return;
    }

    // Create modal
    const modal = document.createElement('div');
    modal.id = 'addSizeModal';
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;
    `;
    modal.innerHTML = `
        <div class="modal-content" style="background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 90%;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>Add New Size</h3>
                <span class="close" onclick="closeAddSizeModal()" style="cursor: pointer; font-size: 24px; font-weight: bold;">&times;</span>
            </div>
            <form id="addSizeForm">
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="sizeNameInput">Size Name:</label>
                    <input type="text" id="sizeNameInput" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="sizePriceInput">Default Price (₱):</label>
                    <input type="number" id="sizePriceInput" min="0" step="0.01" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" onclick="closeAddSizeModal()" class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button type="submit" class="btn-primary" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Size</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);

    // Handle submit
    document.getElementById('addSizeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('sizeNameInput').value.trim();
        const price = parseFloat(document.getElementById('sizePriceInput').value);
        if (!name || isNaN(price) || price < 0) {
            showAdminToast('Please enter valid name and price', 'error');
            return;
        }
        closeAddSizeModal();
        await addAdminSize(name, price);
    });
}

function closeAddSizeModal() {
    const modal = document.getElementById('addSizeModal');
    if (modal) modal.remove();
}

async function showAddProductModal() {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can add products', 'warning');
        return;
    }

    try {
        // Fetch categories fresh for the modal
        const response = await fetch('db/categories_getAll.php');
        const categories = await response.json();

        if (categories.length === 0) {
            showAdminToast('No categories available. Please add categories first.', 'warning');
            return;
        }

        // Create modal
        const modal = document.createElement('div');
        modal.id = 'addProductModal';
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;
        `;
        modal.innerHTML = `
            <div class="modal-content" style="background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 90%;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>Add New Product</h3>
                    <span class="close" onclick="closeAddProductModal()" style="cursor: pointer; font-size: 24px; font-weight: bold;">&times;</span>
                </div>
                <form id="addProductForm">
                    <div class="form-group" style="margin-bottom: 15px;">
                        <label for="productNameInput">Product Name:</label>
                        <input type="text" id="productNameInput" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div class="form-group" style="margin-bottom: 15px;">
                        <label for="productCategorySelect">Category:</label>
                        <select id="productCategorySelect" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                            <option value="">Select Category</option>
                            ${categories.map(cat => `<option value="${cat.categoryID}">${cat.categoryName}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 15px;">
                        <label for="productImageUrl">Image URL (optional):</label>
                        <input type="url" id="productImageUrl" placeholder="https://example.com/image.jpg" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div style="display: flex; gap: 10px; justify-content: flex-end;">
                        <button type="button" onclick="closeAddProductModal()" class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                        <button type="submit" class="btn-primary" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Product</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        // Handle submit
        document.getElementById('addProductForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('productNameInput').value.trim();
            const categoryID = document.getElementById('productCategorySelect').value;
            const imageUrl = document.getElementById('productImageUrl').value.trim();
            if (!name || !categoryID) {
                showAdminToast('Please enter name and select category', 'error');
                return;
            }
            closeAddProductModal();
            await addAdminProduct(name, parseInt(categoryID), imageUrl || 'assest/image/no-image.png');
        });
    } catch (err) {
        console.error('Error loading categories for modal:', err);
        showAdminToast('Failed to load categories', 'error');
    }
}

function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) modal.remove();
}

// Add Category
async function addAdminCategory(categoryName) {
    const formData = new FormData();
    formData.append('categoryName', categoryName);
    
    try {
        const response = await fetch('db/categories_add.php', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (data.status === 'success') {
            showAdminToast('Category added successfully!', 'success');
            loadAdminCategories();
            loadAdminProducts();
        } else {
            showAdminToast('Error: ' + data.message, 'error');
        }
    } catch (error) {
        console.error('Error adding category:', error);
        showAdminToast('Failed to add category', 'error');
    }
}

// Add Size
async function addAdminSize(sizeName, price) {
    const formData = new FormData();
    formData.append('sizeName', sizeName);
    formData.append('price', price);
    
    try {
        const response = await fetch('db/sizes_add.php', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (data.status === 'success') {
            showAdminToast('Size added successfully!', 'success');
            loadAdminSizes();
            loadAdminProducts();
        } else {
            showAdminToast('Error: ' + data.message, 'error');
        }
    } catch (error) {
        console.error('Error adding size:', error);
        showAdminToast('Failed to add size', 'error');
    }
}

async function addAdminProduct(productName, categoryID, imageUrl) {
    const formData = new FormData();
    formData.append('productName', productName);
    formData.append('categoryID', categoryID);
    formData.append('isActive', '1');
    formData.append('image_url', imageUrl);
    
    try {
        const response = await fetch('db/products_add.php', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (data.status === 'success') {
            showAdminToast('Product added successfully!', 'success');
            loadAdminProducts();
        } else {
            showAdminToast('Error: ' + data.message, 'error');
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showAdminToast('Failed to add product', 'error');
    }
}

// Edit Product
function editAdminProduct(productID) {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can edit products', 'warning');
        return;
    }
    
    const product = adminProducts.find(p => p.productID == productID);
    if (!product) {
        showAdminToast('Product not found', 'error');
        return;
    }
    
    const newName = prompt('Enter new product name:', product.productName);
    if (newName && newName.trim() && newName !== product.productName) {
        updateAdminProduct(productID, newName.trim());
    }
}

// Update Product
async function updateAdminProduct(productID, newName) {
    const formData = new FormData();
    formData.append('productID', productID);
    formData.append('productName', newName);
    
    try {
        const response = await fetch('db/products_update.php', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (data.status === 'success') {
            showAdminToast('Product updated successfully!', 'success');
            loadAdminProducts();
        } else {
            showAdminToast('Error: ' + data.message, 'error');
        }
    } catch (error) {
        console.error('Error updating product:', error);
        showAdminToast('Failed to update product', 'error');
    }
}

// Delete Product
function deleteAdminProduct(productID) {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can delete products', 'warning');
        return;
    }
    
    const product = adminProducts.find(p => p.productID == productID);
    if (!product) {
        showAdminToast('Product not found', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete "${product.productName}"?`)) {
        const formData = new FormData();
        formData.append('productID', productID);
        
        fetch('db/products_delete.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                showAdminToast('Product deleted successfully!', 'success');
                loadAdminProducts();
            } else {
                showAdminToast('Error: ' + data.message, 'error');
            }
        })
        .catch(error => {
            console.error('Error deleting product:', error);
            showAdminToast('Failed to delete product', 'error');
        });
    }
}

// Toast notification system
function showAdminToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Style the toast
    Object.assign(toast.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '500',
        zIndex: '10000',
        maxWidth: '300px',
        wordWrap: 'break-word',
        fontFamily: 'Fredoka, sans-serif'
    });
    
    // Set background color based on type
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db'
    };
    toast.style.backgroundColor = colors[type] || colors.info;
    
    // Add to page
    document.body.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}

// Image Upload Modal Functions
function showImageUploadModal() {
    if (window.USER_ROLE !== 'admin') {
        showAdminToast('Only administrators can upload images', 'warning');
        return;
    }

    const modal = document.getElementById('imageUploadModal');
    if (modal) {
        modal.style.display = 'block';
        // Populate product select if not already
        const productSelect = document.getElementById('productSelect');
        if (productSelect && adminProducts.length > 0) {
            productSelect.innerHTML = '<option value="">Choose a product...</option>' +
                adminProducts.map(p => `<option value="${p.productID}">${p.productName}</option>`).join('');
        }
    } else {
        showAdminToast('Upload modal not found', 'error');
    }

    // Add one-time submit handler if not already added
    const form = document.getElementById('imageUploadForm');
    if (form && !form.dataset.handlerAdded) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const productID = document.getElementById('productSelect').value;
            const fileInput = document.getElementById('productImage');
            const file = fileInput.files[0];
            if (!productID || !file) {
                showAdminToast('Please select product and image', 'error');
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB
                showAdminToast('Image too large (max 5MB)', 'error');
                return;
            }

            const formData = new FormData();
            formData.append('productID', productID);
            formData.append('productImage', file);

            try {
                const response = await fetch('db/upload_product_image.php', {
                    method: 'POST',
                    body: formData
                });
                const data = await response.json();
                if (data.status === 'success') {
                    showAdminToast('Image uploaded successfully!', 'success');
                    closeImageUploadModal();
                    loadAdminProducts(); // Reload to show new image
                } else {
                    showAdminToast('Upload failed: ' + (data.message || 'Unknown error'), 'error');
                }
            } catch (error) {
                console.error('Upload error:', error);
                showAdminToast('Upload failed', 'error');
            }
        });
        form.dataset.handlerAdded = 'true';
    }
}

function closeImageUploadModal() {
    const modal = document.getElementById('imageUploadModal');
    if (modal) {
        modal.style.display = 'none';
        // Reset form
        const form = document.getElementById('imageUploadForm');
        if (form) {
            form.reset();
            const productSelect = document.getElementById('productSelect');
            if (productSelect) productSelect.innerHTML = '<option value="">Choose a product...</option>';
        }
    }
}

// Expose functions globally
window.showAddCategoryModal = showAddCategoryModal;
window.showAddSizeModal = showAddSizeModal;
window.showAddProductModal = showAddProductModal;
window.showImageUploadModal = showImageUploadModal;
window.closeImageUploadModal = closeImageUploadModal;
window.loadProducts = loadAdminProducts; // Override the global loadProducts function
window.editAdminProduct = editAdminProduct;
window.deleteAdminProduct = deleteAdminProduct;
