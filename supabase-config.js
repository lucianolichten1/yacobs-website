// /supabase-config.js
(function () {
  function waitForSupabase() {
    return new Promise((resolve) => {
      const check = () => {
        if (window.supabase && typeof window.supabase.createClient === 'function') {
          resolve();
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    });
  }

  async function init() {
    console.log('🔄 Waiting for Supabase library...');
    await waitForSupabase();
    console.log('✅ Supabase library found!');

    // --- YOUR PROJECT KEYS (Anon key is safe to expose on the client) ---
    const SUPABASE_URL = 'https://xdmncndcvpkiyjxlrcms.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkbW5jbmRjdnBraXlqeGxyY21zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyMTUxMjEsImV4cCI6MjA3MDc5MTEyMX0.H00w8Q-aI_42V1_yFQFogQ-NRuwo0yXZ2VN2LSV1IyE';

    // Create client from the UMD global
    const { createClient } = window.supabase;
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Table names
    const TABLES = {
      PRODUCTS: 'products',
      ORDERS: 'orders',
      ORDER_ITEMS: 'order_items',
      ANALYTICS: 'analytics',
      ADMIN_USERS: 'admin_users',
    };

    // Error helper
    function handleSupabaseError(error) {
      console.error('Supabase Error:', error);
      const msg =
        error?.message || error?.details || error?.hint || 'An error occurred. Please try again.';
      if (window.showNotification) window.showNotification(msg, 'error');
      else alert(msg);
    }

    // Session helper
    const SessionManager = {
      getSessionId() {
        let id = localStorage.getItem('session_id');
        if (!id) {
          id = `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
          localStorage.setItem('session_id', id);
        }
        return id;
      },
      clearSession() {
        localStorage.removeItem('session_id');
      },
    };

    // API helpers
    const SupabaseAPI = {
      // PRODUCTS
      async getProducts() {
        console.log('🔍 SupabaseAPI.getProducts() called');
        const { data, error } = await supabaseClient
          .from(TABLES.PRODUCTS)
          .select('*')
          .order('created_at', { ascending: false });
        if (error) {
          console.error('❌ Supabase getProducts error:', error);
          throw error;
        }
        console.log('✅ Supabase getProducts result:', data);
        return data ?? [];
      },

      async getProduct(id) {
        console.log('🔍 SupabaseAPI.getProduct called with ID:', id);
        const { data, error } = await supabaseClient
          .from(TABLES.PRODUCTS)
          .select('*')
          .eq('id', id)
          .single();
        if (error) {
          console.error('❌ Supabase getProduct error:', error);
          throw error;
        }
        console.log('✅ Supabase getProduct success:', data);
        return data;
      },

      async createProduct(productData) {
        console.log('🔧 SupabaseAPI.createProduct called with:', productData);
        
        // Check if product with same SKU already exists
        const { data: existingProduct } = await supabaseClient
          .from(TABLES.PRODUCTS)
          .select('id')
          .eq('sku', productData.sku)
          .maybeSingle();
        
        if (existingProduct) {
          console.log('⚠️ Product with SKU already exists, updating instead');
          // Update existing product
          const { data, error } = await supabaseClient
            .from(TABLES.PRODUCTS)
            .update(productData)
            .eq('id', existingProduct.id)
            .select()
            .single();
          
          if (error) {
            console.error('❌ Supabase updateProduct error:', error);
            throw error;
          }
          console.log('✅ Supabase updateProduct success:', data);
          return data;
        }
        
        // Create new product
        const { data, error } = await supabaseClient
          .from(TABLES.PRODUCTS)
          .insert([productData])
          .select()
          .single();
        
        if (error) {
          console.error('❌ Supabase createProduct error:', error);
          throw error;
        }
        console.log('✅ Supabase createProduct success:', data);
        return data;
      },

      async updateProduct(id, productData) {
        const { data, error } = await supabaseClient
          .from(TABLES.PRODUCTS)
          .update(productData)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return data;
      },

      async deleteProduct(id) {
        const { error } = await supabaseClient.from(TABLES.PRODUCTS).delete().eq('id', id);
        if (error) throw error;
        return true;
      },



      // ORDERS
      async createOrder(sessionId, orderData) {
        const { data, error } = await supabaseClient
          .from(TABLES.ORDERS)
          .insert([{ session_id: sessionId, ...orderData }])
          .select()
          .single();
        if (error) throw error;
        return data;
      },

      async createOrderItems(orderId, items) {
        const rows = items.map((i) => ({
          order_id: orderId,
          product_id: i.product_id,
          quantity: i.quantity,
          price: i.price,
        }));
        const { data, error } = await supabaseClient.from(TABLES.ORDER_ITEMS).insert(rows).select();
        if (error) throw error;
        return data;
      },

      async getOrders() {
        const { data, error } = await supabaseClient
          .from(TABLES.ORDERS)
          .select(`*, order_items (*, products (*))`)
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data ?? [];
      },

      // ANALYTICS
      async getAnalytics() {
        const { data, error } = await supabaseClient
          .from(TABLES.ANALYTICS)
          .select('*')
          .order('metric_date', { ascending: false });
        if (error) throw error;
        return data ?? [];
      },

      async updateAnalytics(metricName, value) {
        const { data, error } = await supabaseClient
          .from(TABLES.ANALYTICS)
          .upsert([
            {
              metric_name: metricName,
              metric_value: value,
              metric_date: new Date().toISOString().split('T')[0],
            },
          ])
          .select()
          .single();
        if (error) throw error;
        return data;
      },

      // FILES
      async uploadImage(file, path) {
        console.log('📤 Uploading image to path:', path);
        
        // First, try to delete existing file if it exists
        try {
          await supabaseClient.storage
            .from('product-images')
            .remove([path]);
          console.log('🗑️ Removed existing file at:', path);
        } catch (deleteError) {
          // File doesn't exist, which is fine
          console.log('ℹ️ No existing file to remove at:', path);
        }
        
        // Upload the new file
        const { data, error } = await supabaseClient.storage
          .from('product-images')
          .upload(path, file, { cacheControl: '3600', upsert: false });
        
        if (error) {
          console.error('❌ Upload error:', error);
          throw error;
        }
        
        console.log('✅ Upload successful:', data);
        const { data: url } = supabaseClient.storage.from('product-images').getPublicUrl(path);
        return url.publicUrl;
      },

      async deleteImage(path) {
        const { error } = await supabaseClient.storage.from('product-images').remove([path]);
        if (error) throw error;
        return true;
      },

      // ADMIN AUTHENTICATION
      async getAdminUsers() {
        const { data, error } = await supabaseClient
          .from(TABLES.ADMIN_USERS)
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data ?? [];
      },

      async addAdminUser(email, password, role = 'admin') {
        // First, create user in Supabase Auth
        const { data: authData, error: authError } = await supabaseClient.auth.signUp({
          email: email,
          password: password,
        });
        
        if (authError) throw authError;

        // Then add to admin_users table
        const { data, error } = await supabaseClient
          .from(TABLES.ADMIN_USERS)
          .insert([{
            email: email,
            role: role,
            is_active: true,
            user_id: authData.user?.id
          }])
          .select()
          .single();
        
        if (error) throw error;
        return data;
      },

      async authenticateAdmin(email, password) {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: email,
          password: password,
        });
        
        if (error) throw error;

        // Check if user is in admin_users table
        const { data: adminUser, error: adminError } = await supabaseClient
          .from(TABLES.ADMIN_USERS)
          .select('*')
          .eq('email', email)
          .eq('is_active', true)
          .single();
        
        if (adminError || !adminUser) {
          throw new Error('Access denied. User is not authorized as admin.');
        }

        return {
          user: data.user,
          adminUser: adminUser
        };
      },

      async getCurrentAdminUser() {
        const { data: { user }, error } = await supabaseClient.auth.getUser();
        if (error || !user) return null;

        const { data: adminUser, error: adminError } = await supabaseClient
          .from(TABLES.ADMIN_USERS)
          .select('*')
          .eq('email', user.email)
          .eq('is_active', true)
          .single();
        
        if (adminError || !adminUser) return null;
        
        return adminUser;
      },

      async signOutAdmin() {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
        return true;
      },
    };

    // Expose for other scripts
    window.SupabaseAPI = SupabaseAPI;
    window.SessionManager = SessionManager;
    window.handleSupabaseError = handleSupabaseError;
    window.TABLES = TABLES;

    console.log('✅ Supabase configuration loaded successfully!');
    console.log('🔗 Connected to:', SUPABASE_URL);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
