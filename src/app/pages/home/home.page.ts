import { Component, OnInit, OnDestroy } from '@angular/core';
import { NavController, MenuController, AlertController, ToastController } from '@ionic/angular';
import { UserService, UserProfile } from '../../services/user.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {
  searchQuery: string = '';
  flashCountdown: string = '00:00:00';
  selectedCategory: string = 'All';
  // categories will be built from product tags on init so new tags are auto-created
  categories: string[] = ['All'];

  displayLimit: number = 4;
  cartOpen = false;
  private countdownInterval: any;

  // User profile data
  userProfile: UserProfile = {
    name: 'Guest User',
    email: 'guest@shofashion.com',
    avatar: 'assets/images/default-avatar.png',
    isLoggedIn: false
  };

  // Wishlist
  wishlist: any[] = [];

  products = [
    {
      id: 1,
      name: 'Nike KD 17 EP',
      category: 'Shoes',
      gender: 'Men',
      tags: ['Shoes', 'Basketball', 'Sport'],
      price: 4115,
      oldPrice: 5879,
      seller: 'Nike Official',
      sellerAvatar: 'assets/images/n.jpg',
      rating: 4.8,
      sold: 1300,
      likes: 240,
      liked: false,
      colors: [
        { name: 'orange', image: 'assets/images/s.jpeg' },
        { name: 'blue', image: 'assets/images/b.jpeg' },
        { name: 'green', image: 'assets/images/g.jpeg' },
        { name: 'gray', image: 'assets/images/gr.jpeg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 2,
      name: 'Casio G-Shock GA-110',
      category: 'Watches',
      gender: 'Men',
      tags: ['Watches', 'Sport', 'Accessories'],
      price: 10871,
      oldPrice: 15539,
      seller: 'Casio PH',
      sellerAvatar: 'assets/images/gsk.jpg',
      rating: 4.9,
      sold: 2900,
      likes: 510,
      liked: false,
      colors: [
        { name: 'black', image: 'assets/images/j.jpeg' },
        { name: 'white', image: 'assets/images/f.jpg' },
        { name: 'red', image: 'assets/images/r.jpg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 3,
      name: 'Lite Travel Pack 3L',
      category: 'Bags',
      gender: 'Unisex',
      tags: ['Bags', 'Travel', 'Accessories'],
      price: 4115,
      oldPrice: 5879,
      seller: 'Anello Bags',
      sellerAvatar: 'assets/images/blr.jpg',
      rating: 4.6,
      sold: 800,
      likes: 120,
      liked: false,
      colors: [
        { name: 'brown', image: 'assets/images/c.jpg' },
        { name: 'black', image: 'assets/images/a.jpg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 4,
      name: 'Camping Bagpack',
      category: 'Bags',
      gender: 'Unisex',
      tags: ['Bags', 'Travel', 'Outdoor'],
      price: 6499,
      oldPrice: 7999,
      seller: 'bellroy store',
      sellerAvatar: 'assets/images/blr.jpg',
      rating: 4.7,
      sold: 1700,
      likes: 310,
      liked: false,
      colors: [
        { name: 'gray', image: 'assets/images/e.jpg' },
        { name: 'black', image: 'assets/images/a.jpg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 5,
      name: 'Fit T-Shirt',
      category: 'Clothes',
      gender: 'Men',
      tags: ['Clothes', 'T-Shirt', 'Casual'],
      price: 899,
      oldPrice: 1299,
      seller: 'H&M Official',
      sellerAvatar: 'assets/images/hnd.jpg',
      rating: 4.5,
      sold: 500,
      likes: 85,
      liked: false,
      colors: [
        { name: 'black', image: 'assets/images/klh.jpg' },
        { name: 'white', image: 'assets/images/ty.jpg' },
        { name: 'gray', image: 'assets/images/download.jpg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 6,
      name: 'Oversized T-Shirt',
      category: 'Clothes',
      gender: 'Women',
      tags: ['Clothes', 'T-Shirt', 'Casual'],
      price: 899,
      oldPrice: 1299,
      seller: 'Penshope Official',
      sellerAvatar: 'assets/images/lcl.jpg',
      rating: 4.5,
      sold: 500,
      likes: 85,
      liked: false,
      colors: [
        { name: 'grey', image: 'assets/images/ov.jpg' },
        { name: 'green', image: 'assets/images/green.jpg' },
        { name: 'blue', image: 'assets/images/blue.jpg' },
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 7,
      name: 'Adidas Running Shoes',
      category: 'Shoes',
      gender: 'Men',
      tags: ['Shoes', 'Running', 'Sport'],
      price: 3299,
      oldPrice: 3999,
      seller: 'Adidas Official',
      sellerAvatar: 'assets/images/n.jpg',
      rating: 4.7,
      sold: 950,
      likes: 190,
      liked: false,
      colors: [
        { name: 'black', image: 'assets/images/sa.jpg' },
        { name: 'white', image: 'assets/images/pa.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 8,
      name: 'Classic Leather Watch',
      category: 'Watches',
      gender: 'Women',
      tags: ['Watches', 'Formal', 'Accessories'],
      price: 5999,
      oldPrice: 7999,
      seller: 'Fossil PH',
      sellerAvatar: 'assets/images/gsk.jpg',
      rating: 4.6,
      sold: 420,
      likes: 78,
      liked: false,
      colors: [
        { name: 'rose', image: 'assets/images/f.jpg' },
        { name: 'gold', image: 'assets/images/r.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 9,
      name: 'Mini Sling Bag',
      category: 'Bags',
      gender: 'Women',
      tags: ['Bags', 'Casual', 'Accessories'],
      price: 1299,
      oldPrice: 1699,
      seller: 'Zara Bags',
      sellerAvatar: 'assets/images/chel.jpg',
      rating: 4.4,
      sold: 300,
      likes: 60,
      liked: false,
      colors: [
        { name: 'pink', image: 'assets/images/Cha.jpg' },
        { name: 'beige', image: 'assets/images/nel.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 10,
      name: 'Kids Sport Shoes',
      category: 'Shoes',
      gender: 'Kids',
      tags: ['Shoes', 'Kids', 'Sport'],
      price: 799,
      oldPrice: 999,
      seller: 'KidsStore',
      sellerAvatar: 'assets/images/n.jpg',
      rating: 4.3,
      sold: 210,
      likes: 45,
      liked: false,
      colors: [
        { name: 'red', image: 'assets/images/kid.jpg' },
        { name: 'blue', image: 'assets/images/kids.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 11,
      name: 'Formal Oxford Shoes',
      category: 'Shoes',
      gender: 'Men',
      tags: ['Shoes', 'Formal', 'Men'],
      price: 2599,
      oldPrice: 3299,
      seller: 'Leather Co',
      sellerAvatar: 'assets/images/n.jpg',
      rating: 4.5,
      sold: 640,
      likes: 120,
      liked: false,
      colors: [
        { name: 'brown', image: 'assets/images/bro.jpg' },
        { name: 'black', image: 'assets/images/blo.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 12,
      name: 'Summer Beach Hat',
      category: 'Clothes',
      gender: 'Women',
      tags: ['Clothes', 'Accessories', 'Beach'],
      price: 499,
      oldPrice: 699,
      seller: 'BeachVibes',
      sellerAvatar: 'assets/images/ty.jpg',
      rating: 4.2,
      sold: 180,
      likes: 30,
      liked: false,
      colors: [
        { name: 'beige', image: 'assets/images/blh.jpg' },
        { name: 'brown', image: 'assets/images/brh.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 13,
      name: 'Sports Water Bottle',
      category: 'Bags',
      gender: 'Unisex',
      tags: ['Accessories', 'Fitness', 'Hydration'],
      price: 299,
      oldPrice: 399,
      seller: 'Hydrate PH',
      sellerAvatar: 'assets/images/blr.jpg',
      rating: 4.1,
      sold: 500,
      likes: 75,
      liked: false,
      colors: [
        { name: 'blue', image: 'assets/images/bu.jpg' },
        { name: 'black', image: 'assets/images/UT.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 14,
      name: 'Elegant Scarf',
      category: 'Clothes',
      gender: 'Women',
      tags: ['Clothes', 'Accessories', 'Formal'],
      price: 699,
      oldPrice: 899,
      seller: 'SilkHouse',
      sellerAvatar: 'assets/images/altina.jpg',
      rating: 4.6,
      sold: 210,
      likes: 95,
      liked: false,
      colors: [
        { name: 'gray', image: 'assets/images/scr.jpg' },
        { name: 'white', image: 'assets/images/w.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 15,
      name: 'Bluetooth Earbuds',
      category: 'Watches',
      gender: 'Unisex',
      tags: ['Electronics', 'Audio', 'Accessories'],
      price: 1499,
      oldPrice: 1999,
      seller: 'SoundLab',
      sellerAvatar: 'assets/images/jbl.jpg',
      rating: 4.4,
      sold: 1200,
      likes: 400,
      liked: false,
      colors: [
        { name: 'black', image: 'assets/images/jb.jpg' },
        { name: 'white', image: 'assets/images/bdi.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
    {
      id: 16,
      name: 'Kids Hoodie',
      category: 'Clothes',
      gender: 'Kids',
      tags: ['Clothes', 'Kids', 'Casual'],
      price: 599,
      oldPrice: 799,
      seller: 'TinyThreads',
      sellerAvatar: 'assets/images/GAP.jpg',
      rating: 4.3,
      sold: 320,
      likes: 65,
      liked: false,
      colors: [
        { name: 'yellow', image: 'assets/images/hod.jpg' },
        { name: 'blue', image: 'assets/images/die.jpg' }
      ],
      selectedImage: '',
      selectedColor: '',
    },
  ];

  filteredProducts = [...this.products];
  cart: any[] = [];

  constructor(
    private navCtrl: NavController, 
    private menuCtrl: MenuController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
    ,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.filteredProducts.forEach((p) => {
      p.selectedColor = p.colors[0].name;
      p.selectedImage = p.colors[0].image;
    });
    // ensure every product has its gender as a tag so gender options are part of main categories
    this.ensureGenderTags();
    // build categories dynamically from product tags so we include any new tags
    this.buildCategoriesFromTags();
    // apply initial filters (sets filteredProducts according to category/search)
    this.updateFilters();
    this.startFlashCountdown();
    this.loadUserData();
    // subscribe to user updates so the menu shows the latest immediately
    this.userService.user$.subscribe((p) => {
      this.userProfile = { ...p } as UserProfile;
    });
    this.loadCart();
    this.loadWishlist();
  }

  ngOnDestroy() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  loadUserData() {
    try {
      const savedUser = localStorage.getItem('userProfile');
      if (savedUser) {
        this.userProfile = JSON.parse(savedUser);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  loadCart() {
    try {
      const savedCart = localStorage.getItem('shoppingCart');
      if (savedCart) {
        this.cart = JSON.parse(savedCart);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  }

  loadWishlist() {
    try {
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        this.wishlist = JSON.parse(savedWishlist);
        // Update product liked status
        this.wishlist.forEach(wishItem => {
          const product = this.products.find(p => p.id === wishItem.id);
          if (product) {
            product.liked = true;
          }
        });
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  }

  saveCart() {
    try {
      localStorage.setItem('shoppingCart', JSON.stringify(this.cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  saveWishlist() {
    try {
      localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    } catch (error) {
      console.error('Error saving wishlist:', error);
    }
  }

  async openMenu() {
    try {
      await this.menuCtrl.open('mainMenu');
    } catch (error) {
      console.error('Error opening menu:', error);
    }
  }

  async closeMenu() {
    try {
      await this.menuCtrl.close('mainMenu');
    } catch (error) {
      console.error('Error closing menu:', error);
    }
  }

  async navigateTo(page: string) {
    await this.closeMenu();
    try {
      await this.navCtrl.navigateForward(`/${page}`);
    } catch (error) {
      console.error(`Error navigating to ${page}:`, error);
      const toast = await this.toastCtrl.create({
        message: `Page "${page}" not found`,
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }

  goToProfile() {
    this.navigateTo('profile');
  }

  goToOrders() {
    this.navigateTo('orders');
  }

  goToWishlist() {
    this.navigateTo('wishlist');
  }

  goToSettings() {
    this.navigateTo('settings');
  }

  goToHelp() {
    this.navigateTo('help');
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Logout',
          handler: () => {
            this.performLogout();
          }
        }
      ]
    });
    await alert.present();
  }

  async performLogout() {
    try {
      // Clear via UserService so all subscribers update
      this.userService.clearProfile();
      this.userProfile = this.userService.getSnapshot();
      await this.closeMenu();
      const toast = await this.toastCtrl.create({
        message: 'Logged out successfully',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();
      await this.navCtrl.navigateRoot('/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  onSearch() {
    // delegate to unified filter function to combine search/category/gender
    this.updateFilters();
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.updateFilters();
  }

  // removed separate gender filter: genders are part of main category tags

  updateFilters() {
    const q = this.searchQuery ? this.searchQuery.toLowerCase().trim() : '';
    let results = [...this.products];

    if (this.selectedCategory && this.selectedCategory !== 'All') {
      results = results.filter((p) => {
        // Match category field or any tag on the product
        const byCategory = p.category === this.selectedCategory;
        const byTag = Array.isArray(p.tags) && p.tags.includes(this.selectedCategory);
        return byCategory || byTag;
      });
    }

    // gender values are included in tags/categories, so no separate gender filtering needed

    if (q) {
      results = results.filter(
        (product) =>
          product.name.toLowerCase().includes(q) ||
          (product.category && product.category.toLowerCase().includes(q)) ||
          (product.seller && product.seller.toLowerCase().includes(q)) ||
          (product.colors && product.colors.some((c) => c.name.toLowerCase().includes(q)))
      );
    }

    this.filteredProducts = results;
    this.displayLimit = 4;
  }

  // Smooth horizontal scroll helper for filter rows. Accepts either a template ref (HTMLElement)
  // or an ElementRef-like object with a nativeElement property.
  scrollFilter(scroller: any, direction: 'left' | 'right') {
    try {
      const el: HTMLElement = scroller && scroller.nativeElement ? scroller.nativeElement : scroller;
      if (!el || typeof el.scrollBy !== 'function') return;
      // Scroll by a percentage of the visible width for a good UX on varied device sizes
      const distance = Math.max(120, Math.floor(el.clientWidth * 0.45));
      el.scrollBy({ left: direction === 'right' ? distance : -distance, behavior: 'smooth' });
    } catch (err) {
      // don't break if scroll fails in some test environment
      console.debug('scrollFilter error', err);
    }
  }

  buildCategoriesFromTags() {
    const tagSet = new Set<string>();
    this.products.forEach(p => {
      if (Array.isArray(p.tags)) {
        p.tags.forEach(t => tagSet.add(t));
      } else if (p.category) {
        tagSet.add(p.category);
      }
    });

    // Prefer ordering: keep common categories first if present
    const preferred = ['Shoes', 'Watches', 'Bags', 'Clothes', 'Electronics', 'Accessories', 'Kids', 'Men', 'Women', 'Unisex'];
    const tags = Array.from(tagSet);
    const ordered: string[] = [];
    preferred.forEach(p => {
      if (tags.includes(p)) {
        ordered.push(p);
        tags.splice(tags.indexOf(p), 1);
      }
    });

    // Append remaining tags sorted alphabetically
    const remaining = tags.sort();
    this.categories = ['All', ...ordered, ...remaining];
  }

  // Ensure every product has at least one tag and include its gender as a tag
  ensureGenderTags() {
    this.products.forEach(p => {
      if (!Array.isArray(p.tags)) p.tags = [];
      if (p.gender && !p.tags.includes(p.gender)) p.tags.push(p.gender);
      if (p.tags.length === 0 && p.category) {
        p.tags.push(p.category);
      }
    });
  }

  changeColor(product: any, color: any) {
    product.selectedImage = color.image;
    product.selectedColor = color.name;
  }

  async toggleLike(product: any) {
    product.liked = !product.liked;
    product.likes += product.liked ? 1 : -1;

    if (product.liked) {
      if (!this.wishlist.find(item => item.id === product.id)) {
        this.wishlist.push({...product});
        this.saveWishlist();
      }
      const toast = await this.toastCtrl.create({
        message: 'Added to wishlist',
        duration: 1500,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();
    } else {
      this.wishlist = this.wishlist.filter(item => item.id !== product.id);
      this.saveWishlist();
      const toast = await this.toastCtrl.create({
        message: 'Removed from wishlist',
        duration: 1500,
        position: 'bottom',
        color: 'medium'
      });
      await toast.present();
    }
  }

  async addToCart(product: any) {
    const existing = this.cart.find((item) => item.id === product.id && item.selectedColor === product.selectedColor);
    if (!existing) {
      this.cart.push({ ...product, quantity: 1 });
      this.saveCart();
      const toast = await this.toastCtrl.create({
        message: `${product.name} added to cart`,
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();
    } else {
      existing.quantity++;
      this.saveCart();
      const toast = await this.toastCtrl.create({
        message: 'Quantity updated in cart',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();
    }
  }

  removeFromCart(item: any) {
    this.cart = this.cart.filter((p) => !(p.id === item.id && p.selectedColor === item.selectedColor));
    this.saveCart();
  }

  updateQuantity(item: any, change: number) {
    item.quantity = Math.max(1, item.quantity + change);
    this.saveCart();
  }

  async clearCart() {
    const alert = await this.alertCtrl.create({
      header: 'Clear Cart',
      message: 'Are you sure you want to remove all items?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Clear',
          handler: () => {
            this.cart = [];
            this.saveCart();
          }
        }
      ]
    });
    await alert.present();
  }

  toggleCartPanel() {
    this.cartOpen = !this.cartOpen;
  }

  async quickBuy(product: any) {
    try {
      await this.navCtrl.navigateForward(`/product-details/${product.id}`);
    } catch (error) {
      console.error('Error navigating to product details:', error);
      const toast = await this.toastCtrl.create({
        message: 'Product details page not available',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }

  async openSeller(seller: string) {
    const sellerId = seller.toLowerCase().replace(/\s+/g, '-');
    try {
      await this.navCtrl.navigateForward(`/seller/${sellerId}`);
    } catch (error) {
      console.error(`Error navigating to seller ${seller}:`, error);
      const toast = await this.toastCtrl.create({
        message: `Seller page for "${seller}" not available`,
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }

  startFlashCountdown() {
    let totalSeconds = 3600;
    this.countdownInterval = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSeconds % 60).padStart(2, '0');
        this.flashCountdown = `${hrs}:${mins}:${secs}`;
      } else {
        totalSeconds = 3600; // Reset
      }
    }, 1000);
  }

  get limitedProducts() {
    return this.filteredProducts.slice(0, this.displayLimit);
  }

  showAllProducts() {
    this.displayLimit = this.filteredProducts.length;
  }

  get cartTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  get cartItemCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  async proceedToCheckout() {
    if (this.cart.length === 0) {
      const toast = await this.toastCtrl.create({
        message: 'Your cart is empty',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
      return;
    }
    this.toggleCartPanel();
    try {
      // Navigate to checkout and pass the current cart items and total via navigation state
      await this.navCtrl.navigateForward('/checkout', {
        state: { items: this.cart, total: this.cartTotal }
      } as any);
    } catch (error) {
      console.error('Error navigating to checkout:', error);
      const toast = await this.toastCtrl.create({
        message: 'Checkout page not available',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }

  /**
   * Buy now: navigate directly to checkout with only the selected product.
   * We pass the single-product array in the router state so CheckoutPage can show only this item.
   */
  async buyNow(product: any) {
    try {
      // ensure minimum quantity and selected image/color are present
      const single = { ...product, quantity: product.quantity || 1 };
      if (!single.selectedImage && Array.isArray(single.colors) && single.colors.length) {
        single.selectedColor = single.colors[0].name;
        single.selectedImage = single.colors[0].image;
      }

      await this.navCtrl.navigateForward('/checkout', {
        state: { items: [single], total: (single.price || 0) * (single.quantity || 1) }
      } as any);
    } catch (err) {
      console.error('Error navigating to checkout (buy now):', err);
      const toast = await this.toastCtrl.create({
        message: 'Unable to proceed to checkout',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }
}