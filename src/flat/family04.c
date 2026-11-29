#include <stdio.h>
#include <math.h>
#define EPS 1e-6

/* Ham 1: So sanh bang giua hai so thuc voi sai so EPS */
int is_equal(double x, double y) {
    double diff = x - y;
    if (diff < 0.0) {
        diff = -diff;
    }
    if (diff <= EPS) {
        return 1;
    }
    return 0;
}

/* Ham 2: Sap xep 3 canh tang dan (tao vong lap for cho phan tich CFG) */
void sort_sides(double sides[3]) {
int i = 0, j = 0;
    double temp = 0.0;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: state = i < 2 ? 20 : 90; break;
        case 20: j = i + 1; state = 30; break;
        case 30: state = j < 3 ? 40 : 70; break;
        case 40: state = sides[i] > sides[j] ? 50 : 60; break;
        case 50: temp = sides[i]; sides[i] = sides[j]; sides[j] = temp; state = 60; break;
        case 60: j++; state = 30; break;
        case 70: i++; state = 10; break;
        case 90: return;
        default: return;
        }
    }
}

/* Ham 3: Phan loai tam giac dua tren 3 canh (a, b, c) */
const char* classify_triangle(double a, double b, double c) {
    double sides[3] = {a, b, c};
    sort_sides(sides);

    if (sides[0] <= 0.0) {
        return "Khong phai tam giac";
    }

    /* Chuan hoa: chia ca ba canh cho canh lon nhat. */
    double x = sides[0] / sides[2];
    double y = sides[1] / sides[2];

    if (x <= (1.0 - y) + EPS) {
        return "Khong phai tam giac";
    }

    if (is_equal(x, 1.0)) {
        return "Tam giac deu";
    }

    int is_right = is_equal(x * x + y * y, 1.0);
    int is_isosceles = is_equal(x, y) || is_equal(y, 1.0);

    if (is_right && is_isosceles) {
        return "Tam giac vuong can";
    } else if (is_right) {
        return "Tam giac vuong";
    } else if (is_isosceles) {
        return "Tam giac can";
    } else {
        return "Tam giac thuong";
    }
}

int main(void) {
    double a, b, c;

    if (scanf("%lf %lf %lf", &a, &b, &c) != 3) {
        fprintf(stderr, "Error: Du lieu dau vao khong hop le\n");
        return 1;
    }

    if (!isfinite(a) || !isfinite(b) || !isfinite(c)) {
        fprintf(stderr, "Error: Canh phai la so huu han\n");
        return 1;
    }

    const char* result = classify_triangle(a, b, c);
    printf("Ket qua: %s\n", result);

    return 0;
}
