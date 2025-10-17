// Modern Product Management System
categories = categories || [];
sizes = sizes || [];
products = products || [];

// Initialize product management
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    loadSizes();
    loadProducts();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Category management
    document.getElementById('addCategory')?.addEventListener('click', addCategory);
    document.getElementById('newCategory')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addCategory();
    });

    // Size management
    document.getElementById('addSizeBtn')?.addEventListener('click', addSize);
    document.getElementById('newSizeName')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addSize();
    });

    // Product filtering
    document.getElementById('categoryFilter')?.addEventListener('change', filterProducts);
}

// Load Categories
async function loadCategories() {
    try {
        const response = await fetch('db/categories_getAll.php');
        const data = await response.json();
        categories = data;
        renderCategories();
        updateCategoryFilter();
    } catch (error) {
        console.error('Error loading categories:', error);
        showToast('Failed to load categories', 'error');
    }
}

// Load Sizes
async function loadSizes() {
    try {
        const response = await fetch('db/sizes_get.php');
        const data = await response.json();
        sizes = data;
        renderSizes();
    } catch (error) {
        console.error('Error loading sizes:', error);
        showToast('Failed to load sizes', 'error');
    }
}

// Load Products
async function loadProducts() {
    try {
        const response = await fetch('db/products_getAll.php');
        const data = await response.json();
        products = data;
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        showToast('Failed to load products', 'error');
    }
}

// Render Categories
function renderCategories() {
    const container = document.getElementById('categoryList');
    if (!container) return;

    if (categories.length === 0) {
        container.innerHTML = '<div class="empty-state">No categories found</div>';
        return;
    }

    container.innerHTML = categories.map(cat => `
        <div class="list-item">
            <span class="item-name">${cat.categoryName}</span>
            <div class="item-actions">
                <button class="btn-small btn-primary" onclick="editCategory(${cat.categoryID})">Edit</button>
                <button class="btn-small btn-danger" onclick="deleteCategory(${cat.categoryID})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Render Sizes
function renderSizes() {
    const container = document.getElementById('sizeList');
    if (!container) return;

    if (sizes.length === 0) {
        container.innerHTML = '<div class="empty-state">No sizes found</div>';
        return;
    }

    container.innerHTML = sizes.map(size => `
        <div class="list-item">
            <span class="item-name">${size.sizeName} - ₱${size.defaultPrice}</span>
            <div class="item-actions">
                <button class="btn-small btn-primary" onclick="editSize(${size.sizeID})">Edit</button>
                <button class="btn-small btn-danger" onclick="deleteSize(${size.sizeID})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Render Products
function renderProducts() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (products.length === 0) {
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

    tbody.innerHTML = products.map(product => {
        const productSizes = product.sizes || [];
        const sizesText = productSizes.length > 0 
            ? productSizes.map(s => `${s.sizeName}: ₱${s.price}`).join(', ')
            : 'No sizes';

        return `
            <tr>
                <td>
                    <img src="${product.image_url || 'assest/image/no-image.png'}" alt="${product.productName}" style="width:50px; height:50px; object-fit: cover;">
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
                <td>${product.created_at || 'N/A'}</td>
                <td>
                    <button class="btn-small btn-primary" onclick="editProduct(${product.productID})">Edit</button>
                    <button class="btn-small btn-danger" onclick="deleteProduct(${product.productID})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Add Category
async function addCategory() {
    const input = document.getElementById('newCategory');
    const name = input.value.trim();
    
    if (!name) {
        showToast('Please enter a category name', 'error');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('categoryName', name);

        const response = await fetch('db/categories_add.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        
        if (result.status === 'success') {
            showToast('Category added successfully', 'success');
            closeAddCategoryModal();
            loadCategories();
        } else {
            showToast(result.message || 'Failed to add category', 'error');
        }
    } catch (error) {
        console.error('Error adding category:', error);
        showToast('Failed to add category', 'error');
    }
}

// Add Size
async function addSize() {
    const nameInput = document.getElementById('newSizeName');
    const priceInput = document.getElementById('newSizePrice');
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);

    if (!name || isNaN(price)) {
        showToast('Please enter both size name and price', 'error');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('sizeName', name);
        formData.append('defaultPrice', price);

        const response = await fetch('db/sizes_add.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        
        if (result.status === 'success') {
            showToast('Size added successfully', 'success');
            nameInput.value = '';
            priceInput.value = '';
            loadSizes();
        } else {
            showToast(result.message || 'Failed to add size', 'error');
        }
    } catch (error) {
        console.error('Error adding size:', error);
        showToast('Failed to add size', 'error');
    }
}

// Update Category Filter
function updateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (!filter) return;

    filter.innerHTML = '<option value="">All Categories</option>' +
        categories.map(cat => `<option value="${cat.categoryID}">${cat.categoryName}</option>`).join('');
}

// Filter Products
function filterProducts() {
    const filter = document.getElementById('categoryFilter');
    const categoryId = filter ? filter.value : '';
    
    if (!categoryId) {
        renderProducts();
        return;
    }

    const filteredProducts = products.filter(product => product.categoryID == categoryId);
    const tbody = document.getElementById('productsTableBody');
    
    if (!tbody) return;

    if (filteredProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">No products in this category</div>
                </td>
            </tr>
        `;
        return;
    }

    // Render filtered products
    tbody.innerHTML = filteredProducts.map(product => {
        const productSizes = product.sizes || [];
        const sizesText = productSizes.length > 0 
            ? productSizes.map(s => `${s.sizeName}: ₱${s.price}`).join(', ')
            : 'No sizes';

        return `
            <tr>
                <td>
                    <img src="${product.image_url || 'assest/image/no-image.png'}" alt="${product.productName}" style="width:50px; height:50px; object-fit: cover;">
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
                <td>${product.created_at || 'N/A'}</td>
                <td>
                    <button class="btn-small btn-primary" onclick="editProduct(${product.productID})">Edit</button>
                    <button class="btn-small btn-danger" onclick="deleteProduct(${product.productID})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Modal Functions
function createCategoryModal() {
    const modal = document.createElement('div');
    modal.id = 'addCategoryModal';
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: none; align-items: center; justify-content: center;
    `;
    modal.innerHTML = `
        <div class="modal-content" style="background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 90%;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>Add New Category</h3>
                <span class="close" onclick="closeAddCategoryModal()" style="cursor: pointer; font-size: 24px; font-weight: bold;">&times;</span>
            </div>
            <form id="categoryForm">
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="newCategory">Category Name:</label>
                    <input type="text" id="newCategory" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" onclick="closeAddCategoryModal()" class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button type="submit" class="btn-primary" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Category</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function showAddCategoryModal() {
    let modal = document.getElementById('addCategoryModal');
    if (!modal) {
        modal = createCategoryModal();
    }
    modal.style.display = 'flex';

    // Focus on category input
    const input = document.getElementById('newCategory');
    if (input) input.focus();

    // Add submit handler if not already added
    const form = modal.querySelector('#categoryForm');
    if (form && !form.dataset.submittedAdded) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            addCategory();
        });
        form.dataset.submittedAdded = 'true';
    }
}

function closeAddCategoryModal() {
    const modal = document.getElementById('addCategoryModal');
    if (modal) {
        modal.style.display = 'none';
        // Clear input
        const input = document.getElementById('newCategory');
        if (input) input.value = '';
    }
}

function showAddSizeModal() {
    // Focus on size name input
    const input = document.getElementById('newSizeName');
    if (input) input.focus();
}

async function showAddProductModal() {
    if (window.USER_ROLE !== 'admin') {
        showToast('Only administrators can add products', 'warning');
        return;
    }

    try {
        // Fetch categories fresh for the modal
        const response = await fetch('db/categories_getAll.php');
        const categories = await response.json();

        if (categories.length === 0) {
            showToast('No categories available. Please add categories first.', 'warning');
            return;
        }

        // Create or get modal
        let modal = document.getElementById('addProductModal');
        if (!modal) {
            modal = createProductModal();
        }

        // Populate categories
        const categorySelect = modal.querySelector('#productCategory');
        if (categorySelect) {
            categorySelect.innerHTML = '<option value="">Select Category</option>' +
                categories.map(cat => `<option value="${cat.categoryID}">${cat.categoryName}</option>`).join('');
        }

        modal.style.display = 'block';

        // Add submit handler if not already added
        const form = modal.querySelector('#productForm');
        if (form && !form.dataset.submittedAdded) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = document.getElementById('productName').value.trim();
                const categoryID = document.getElementById('productCategory').value;
                const imageUrl = document.getElementById('productImage').value.trim();
                if (!name || !categoryID) {
                    showToast('Please enter name and select category', 'error');
                    return;
                }
                closeProductModal();
                // Use the addAdminProduct function from AdminProducts.js
                if (typeof addAdminProduct === 'function') {
                    await addAdminProduct(name, parseInt(categoryID), imageUrl || 'assest/image/no-image.png');
                } else {
                    showToast('Add product function not available', 'error');
                }
            });
            form.dataset.submittedAdded = 'true';
        }
    } catch (err) {
        console.error('Error loading categories for modal:', err);
        showToast('Failed to load categories', 'error');
    }
}

function createProductModal() {
    const modal = document.createElement('div');
    modal.id = 'addProductModal';
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: none; align-items: center; justify-content: center;
    `;
    modal.innerHTML = `
        <div class="modal-content" style="background: white; padding: 20px; border-radius: 8px; max-width: 400px; width: 90%;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>Add New Product</h3>
                <span class="close" onclick="closeProductModal()" style="cursor: pointer; font-size: 24px; font-weight: bold;">&times;</span>
            </div>
            <form id="productForm">
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="productName">Product Name:</label>
                    <input type="text" id="productName" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="productCategory">Category:</label>
                    <select id="productCategory" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                        <option value="">Select Category</option>
                    </select>
                </div>
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="productImage">Image URL (optional):</label>
                    <input type="url" id="productImage" placeholder="https://example.com/image.jpg" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" onclick="closeProductModal()" class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button type="submit" class="btn-primary" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Product</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function closeProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) modal.style.display = 'none';
}

// Toast notifications
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast') || createToastElement();
    const toastMessage = toast.querySelector('#toast-message');
    
    if (toastMessage) {
        toastMessage.innerText = message;
        toast.className = 'toast show';
        
        if (type === 'error') {
            toast.classList.add('toast-error');
        } else if (type === 'success') {
            toast.classList.add('toast-success');
        }
        
        setTimeout(() => {
            toast.className = toast.className.replace('show', '');
        }, 4000);
    }
}

function createToastElement() {
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.innerHTML = '<span id="toast-message"></span>';
    document.body.appendChild(toast);
    return toast;
}

// Placeholder functions for future implementation
function editCategory(id) {
    showToast('Edit category functionality coming soon', 'info');
}

function deleteCategory(id) {
    if (confirm('Are you sure you want to delete this category?')) {
        showToast('Delete category functionality coming soon', 'info');
    }
}

function editSize(id) {
    showToast('Edit size functionality coming soon', 'info');
}

function deleteSize(id) {
    if (confirm('Are you sure you want to delete this size?')) {
        showToast('Delete size functionality coming soon', 'info');
    }
}

function editProduct(id) {
    showToast('Edit product functionality coming soon', 'info');
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        showToast('Delete product functionality coming soon', 'info');
    }
}

// Expose functions globally
window.showAddCategoryModal = showAddCategoryModal;
window.closeAddCategoryModal = closeAddCategoryModal;
window.showAddSizeModal = showAddSizeModal;
window.showAddProductModal = showAddProductModal;
window.closeProductModal = closeProductModal;
